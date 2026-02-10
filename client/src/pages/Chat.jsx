import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import Peer from "simple-peer";
import { Send, LogOut, Search, MoreVertical, Phone, Video } from "lucide-react";
import api from "../lib/axios";
import Avatar from "../components/Avatar";
import VideoCall from "../components/VideoCall";

const socket = io.connect(import.meta.env.VITE_API_URL || "http://localhost:5000");

const Chat = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [currentMessage, setCurrentMessage] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [messageList, setMessageList] = useState([]);
    // State for unread messages: { [userId]: count }
    const [unreadMessages, setUnreadMessages] = useState({});

    // Video Call State
    const [stream, setStream] = useState(null);
    const [receivingCall, setReceivingCall] = useState(false);
    const [caller, setCaller] = useState("");
    const [callerSignal, setCallerSignal] = useState(null);
    const [callAccepted, setCallAccepted] = useState(false);
    const [callEnded, setCallEnded] = useState(false);
    const [name, setName] = useState("");
    const [showVideoModal, setShowVideoModal] = useState(false);

    const myVideo = useRef();
    const userVideo = useRef();
    const connectionRef = useRef();
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messageList]);

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem("userInfo"));
        if (!userInfo) {
            navigate("/login");
        } else {
            setUser(userInfo);
            socket.emit("join_room", userInfo._id);
        }
    }, [navigate]);

    // Request Media Permissions on Load


    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const { data } = await api.get("/users");
                const otherUsers = data.filter(u => u._id !== user?._id);
                setUsers(otherUsers);
            } catch (error) {
                console.error("Error fetching users", error);
            }
        };
        if (user) fetchUsers();
    }, [user]);

    // When a user is selected, clear their unread count
    useEffect(() => {
        if (selectedUser) {
            setUnreadMessages(prev => {
                const newUnread = { ...prev };
                delete newUnread[selectedUser._id];
                return newUnread;
            });
        }
    }, [selectedUser]);

    useEffect(() => {
        const fetchMessages = async () => {
            if (selectedUser && user) {
                try {
                    const { data } = await api.get(`/messages/${selectedUser._id}?senderId=${user._id}`);
                    setMessageList(data);
                } catch (error) {
                    console.error("Error fetching messages", error);
                }
            }
        };
        fetchMessages();
    }, [selectedUser, user]);

    useEffect(() => {
        socket.on("receiveMessage", (data) => {
            if (!user) return;
            // If the message is from the currently selected user, add it to the list
            if (selectedUser && data.sender._id === selectedUser._id) {
                setMessageList((list) => [...list, data]);
            }
            // If the message is NOT from the selected user (and not from myself), increment unread count
            else if (data.sender._id !== user._id) {
                setUnreadMessages(prev => ({
                    ...prev,
                    [data.sender._id]: (prev[data.sender._id] || 0) + 1
                }));
            }

            // Also handle showing my own messages
            if (selectedUser && data.recipient === selectedUser._id && data.sender._id === user._id) {
                setMessageList((list) => [...list, data]);
            }
        });

        // Video Call Signaling Events
        socket.on("callUser", (data) => {
            setReceivingCall(true);
            setCaller(data.from);
            setName(data.name);
            setCallerSignal(data.signal);
        });

        socket.on("callEnded", () => {
            setCallEnded(true);
            setCallAccepted(false);
            setReceivingCall(false);
            setShowVideoModal(false);

            // Stop all tracks to turn off camera
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                setStream(null);
            }

            if (connectionRef.current) {
                connectionRef.current.destroy();
            }
            window.location.reload(); // Simple way to reset peer connection state
        });

        return () => {
            socket.off("receiveMessage");
            socket.off("callUser");
            socket.off("callEnded");
        };
    }, [selectedUser, user]);

    useEffect(() => {
        socket.on("newUser", (newUser) => {
            setUsers((prevUsers) => {
                if (newUser._id === user?._id || prevUsers.find(u => u._id === newUser._id)) {
                    return prevUsers;
                }
                return [...prevUsers, newUser];
            });
        });
        return () => socket.off("newUser");
    }, [user]);

    const sendMessage = async () => {
        if (currentMessage.trim() !== "" && selectedUser) {
            const messageData = {
                sender: user._id,
                recipient: selectedUser._id,
                content: currentMessage,
            };
            await socket.emit("sendMessage", messageData);
            setCurrentMessage("");
        }
    };

    // Video Call Functions
    const callUser = (id) => {
        const peer = new Peer({
            initiator: true,
            trickle: false,
            stream: stream
        });

        peer.on("signal", (data) => {
            socket.emit("callUser", {
                userToCall: id,
                signalData: data,
                from: user._id,
                name: user.username
            });
        });

        peer.on("stream", (currentStream) => {
            if (userVideo.current) {
                userVideo.current.srcObject = currentStream;
            }
        });

        socket.on("callAccepted", (signal) => {
            setCallAccepted(true);
            peer.signal(signal);
        });

        connectionRef.current = peer;
        setShowVideoModal(true);
        setName(selectedUser.username);
    };

    const answerCall = () => {
        setCallAccepted(true);
        setShowVideoModal(true);
        setReceivingCall(false); // Hide the incoming popup

        const peer = new Peer({
            initiator: false,
            trickle: false,
            stream: stream
        });

        peer.on("signal", (data) => {
            socket.emit("answerCall", { signal: data, to: caller });
        });

        peer.on("stream", (currentStream) => {
            if (userVideo.current) {
                userVideo.current.srcObject = currentStream;
            }
        });

        peer.signal(callerSignal);
        connectionRef.current = peer;
    };

    const leaveCall = () => {
        setCallEnded(true);
        if (connectionRef.current) {
            connectionRef.current.destroy();
        }
        // Notify other user
        const otherId = selectedUser ? selectedUser._id : caller;
        socket.emit("endCall", { to: otherId });
        setShowVideoModal(false);
        window.location.reload();
    };

    const handleLogout = () => {
        localStorage.removeItem("userInfo");
        navigate("/login");
    };

    if (!user) return <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-500">Loading...</div>;

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden font-sans relative">
            {/* Incoming Call Notification */}
            {receivingCall && !callAccepted && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-white p-4 rounded-xl shadow-2xl z-50 animate-bounce-in border border-violet-100 flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                    <div>
                        <h3 className="font-semibold text-slate-800">{name} is calling...</h3>
                        <p className="text-xs text-slate-500">Incoming Video Call</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={answerCall}
                            className="p-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors shadow-lg"
                        >
                            <Phone size={20} />
                        </button>
                    </div>
                </div>
            )}

            {/* Video Call Modal */}
            {showVideoModal && (
                <VideoCall
                    stream={stream}
                    callAccepted={callAccepted}
                    callEnded={callEnded}
                    userVideo={userVideo}
                    myVideo={myVideo}
                    name={name}
                    endCall={leaveCall}
                />
            )}

            {/* Sidebar */}
            <div className={`w-full md:w-80 bg-white border-r border-slate-200 flex flex-col ${selectedUser ? "hidden md:flex" : "flex"}`}>
                {/* Header */}
                <div className="h-16 px-4 border-b border-slate-200 flex justify-between items-center shrink-0 bg-slate-50/50 backdrop-blur-sm">
                    <div className="flex items-center gap-2">
                        <Avatar user={user} size="sm" />
                        <span className="font-semibold text-slate-800">{user.username}</span>
                    </div>
                    <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                        <LogOut size={18} />
                    </button>
                </div>

                {/* Search */}
                <div className="p-4 border-b border-slate-100">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-violet-500/50 outline-none text-slate-700 placeholder-slate-400 transition-all"
                        />
                    </div>
                </div>

                {/* User List */}
                <div className="flex-1 overflow-y-auto">
                    {users.filter(u => u.username.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 ? (
                        <div className="p-8 text-center text-slate-400 text-sm">
                            {searchQuery ? "No users found." : "No other users found."}
                        </div>
                    ) : (
                        users.filter(u => u.username.toLowerCase().includes(searchQuery.toLowerCase())).map((u) => (
                            <div
                                key={u._id}
                                onClick={() => setSelectedUser(u)}
                                className={`px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors border-b border-slate-50 relative ${selectedUser?._id === u._id
                                    ? "bg-violet-50 border-l-4 border-l-violet-600 border-b-transparent"
                                    : "hover:bg-slate-50 border-l-4 border-l-transparent"
                                    }`}
                            >
                                <Avatar user={u} selected={selectedUser?._id === u._id} />
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline">
                                        <h3 className={`text-sm font-medium ${selectedUser?._id === u._id ? "text-violet-900" : "text-slate-700"}`}>
                                            {u.username}
                                        </h3>
                                        {/* Unread Badge */}
                                        {unreadMessages[u._id] > 0 && (
                                            <span className="ml-2 bg-violet-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm">
                                                {unreadMessages[u._id] > 9 ? '9+' : unreadMessages[u._id] + ' msg'}
                                            </span>
                                        )}
                                    </div>
                                    <p className={`text-xs truncate ${unreadMessages[u._id] > 0 ? "text-slate-600 font-medium" : "text-slate-400"}`}>
                                        {unreadMessages[u._id] > 0 ? "New message!" : "Tap to chat"}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className={`flex-1 flex flex-col bg-white ${!selectedUser ? "hidden md:flex" : "flex"}`}>
                {selectedUser ? (
                    <>
                        {/* Chat Header */}
                        <div className="h-16 px-6 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white/80 backdrop-blur-md z-10 sticky top-0">
                            <div className="flex items-center gap-3">
                                <button onClick={() => setSelectedUser(null)} className="md:hidden text-slate-500 mr-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                                    </svg>
                                </button>
                                <Avatar user={selectedUser} />
                                <div>
                                    <h2 className="font-semibold text-slate-800">{selectedUser.username}</h2>
                                    <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block"></span> Online
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-4 text-slate-400">
                                <Phone className="hover:text-violet-600 cursor-pointer transition-colors" size={20} />
                                <Video
                                    className="hover:text-violet-600 cursor-pointer transition-colors"
                                    size={20}
                                    onClick={() => callUser(selectedUser._id)}
                                />
                                <MoreVertical className="hover:text-violet-600 cursor-pointer transition-colors" size={20} />
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 space-y-4">
                            {messageList.map((msg, index) => {
                                const isMyMessage = msg.sender._id === user._id;
                                return (
                                    <div
                                        key={index}
                                        className={`flex ${isMyMessage ? "justify-end" : "justify-start"}`}
                                    >
                                        <div className={`flex items-end gap-2 max-w-[80%] md:max-w-[60%] ${isMyMessage ? "flex-row-reverse" : ""}`}>
                                            {!isMyMessage && <Avatar user={msg.sender} size="xs" />}
                                            <div
                                                className={`px-4 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed ${isMyMessage
                                                    ? "bg-violet-600 text-white rounded-br-none"
                                                    : "bg-white text-slate-800 border border-slate-100 rounded-bl-none"
                                                    }`}
                                            >
                                                <p>{msg.content}</p>
                                                <p className={`text-[10px] mt-1 text-right ${isMyMessage ? "text-violet-200" : "text-slate-400"}`}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 bg-white border-t border-slate-200 shrink-0">
                            <div className="flex gap-2 items-center bg-slate-50 border border-slate-200 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-violet-100 focus-within:border-violet-400 transition-all shadow-sm">
                                <input
                                    type="text"
                                    value={currentMessage}
                                    onChange={(e) => setCurrentMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                                    placeholder="Type your message..."
                                    className="flex-1 bg-transparent border-none focus:outline-none text-slate-700 text-sm py-1"
                                />
                                <button
                                    onClick={sendMessage}
                                    disabled={!currentMessage.trim()}
                                    className={`p-2 rounded-full transition-all ${currentMessage.trim()
                                        ? "bg-violet-600 text-white hover:bg-violet-700 shadow-md transform hover:scale-105"
                                        : "bg-slate-200 text-slate-400 cursor-not-allowed"
                                        }`}
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center bg-slate-50/50">
                        <div className="w-20 h-20 bg-violet-50 rounded-full flex items-center justify-center mb-6 shadow-sm">
                            <Send className="text-violet-400" size={36} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">Welcome to Chat</h3>
                        <p className="text-slate-500 text-sm mt-2">Select a conversation to start messaging</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chat;
