import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Upload } from 'lucide-react';

const colors = [
    { bg: "bg-gradient-to-br from-blue-500 to-indigo-600", name: "Ocean" },
    { bg: "bg-gradient-to-br from-emerald-500 to-teal-600", name: "Emerald" },
    { bg: "bg-gradient-to-br from-orange-400 to-pink-600", name: "Sunset" },
    { bg: "bg-gradient-to-br from-purple-500 to-violet-600", name: "Amethyst" },
    { bg: "bg-gradient-to-br from-cyan-500 to-blue-600", name: "Sky" },
    { bg: "bg-gradient-to-br from-rose-500 to-red-600", name: "Rose" },
];

const AvatarSelector = ({ onSelect }) => {
    const [selectedColor, setSelectedColor] = useState(null);

    const handleSelect = (color) => {
        setSelectedColor(color.bg);
        onSelect(color.bg);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Basic size validation (e.g., 2MB)
            if (file.size > 2 * 1024 * 1024) {
                alert("File size must be less than 2MB");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                onSelect(reader.result);
                setSelectedColor("image"); // Special state for custom image
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="flex gap-3 justify-center py-2 items-center">
            {colors.map((color, index) => (
                <motion.button
                    key={index}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => { e.preventDefault(); handleSelect(color); }}
                    className={`w-8 h-8 rounded-full ${color.bg} flex items-center justify-center shadow-sm border-2 ${selectedColor === color.bg ? 'border-gray-600' : 'border-transparent'}`}
                    title={color.name}
                >
                    {selectedColor === color.bg && <Check size={14} className="text-gray-700" />}
                </motion.button>
            ))}

            <div className="w-px h-6 bg-slate-300 mx-1"></div>

            <label className="cursor-pointer">
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                />
                <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className={`w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shadow-sm border-2 ${selectedColor === 'image' ? 'border-gray-600' : 'border-slate-200'} hover:bg-slate-200 transition-colors`}
                    title="Upload Image"
                >
                    <Upload size={14} className="text-slate-600" />
                </motion.div>
            </label>
        </div>
    );
};

export default AvatarSelector;
