import { motion, useMotionValue, useTransform, useAnimation } from 'framer-motion';
import { useState } from 'react';
import { Info, Heart, X, Bookmark, Eye } from 'lucide-react';

export default function SwipeCard({ movie, onSwipe, onAction }) {
    const x = useMotionValue(0);
    const controls = useAnimation();
    
    // Transforms for visual feedback
    const rotate = useTransform(x, [-200, 200], [-15, 15]);
    const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);
    const likeOpacity = useTransform(x, [0, 100], [0, 1]);
    const nopeOpacity = useTransform(x, [0, -100], [0, 1]);

    const handleDragEnd = async (e, info) => {
        const threshold = 100;
        
        if (info.offset.x > threshold) {
            await controls.start({ x: 500, opacity: 0, transition: { duration: 0.3 } });
            onSwipe(movie, 'right');
        } else if (info.offset.x < -threshold) {
            await controls.start({ x: -500, opacity: 0, transition: { duration: 0.3 } });
            onSwipe(movie, 'left');
        } else {
            // Spring back to center
            controls.start({ x: 0, y: 0, transition: { type: "spring", stiffness: 300, damping: 20 }});
        }
    };

    const imageUrl = movie.poster_path 
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : 'https://via.placeholder.com/500x750?text=No+Poster';

    return (
        <motion.div
            style={{ x, rotate, opacity }}
            animate={controls}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            className="absolute top-0 w-full h-full bg-surface rounded-2xl overflow-hidden shadow-2xl origin-bottom cursor-grab active:cursor-grabbing swipe-card"
        >
            <div className="relative w-full h-full">
                <img src={imageUrl} alt={movie.title} className="w-full h-full object-cover pointer-events-none" />
                
                {/* Gradient overlay */}
                <div className="absolute bottom-0 w-full p-4 sm:p-6 pt-24 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col justify-end text-left">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1 leading-tight line-clamp-2">{movie.title}</h2>
                    <p className="text-[11px] sm:text-sm text-gray-300 line-clamp-3 mb-2">{movie.overview}</p>
                    
                    {/* Explanation Badge */}
                    {movie.explanation && (
                        <div className="inline-flex items-center gap-1 mt-2 text-xs text-primary font-medium bg-primary/10 px-3 py-1 rounded-full border border-primary/20 backdrop-blur-sm self-start">
                            <Info size={12} />
                            {movie.explanation}
                        </div>
                    )}
                    
                    {/* Action Buttons */}
                    {onAction && (
                        <div className="flex gap-3 mt-4 pointer-events-auto">
                            <button 
                                onClick={(e) => { e.stopPropagation(); onAction(movie, 'saved'); }}
                                className="flex items-center justify-center p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md transition-colors text-white"
                                title="Watch Later"
                            >
                                <Bookmark size={18} />
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); onAction(movie, 'watched'); }}
                                className="flex items-center justify-center p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md transition-colors text-white"
                                title="Already Seen"
                            >
                                <Eye size={18} />
                            </button>
                        </div>
                    )}
                </div>

                {/* Overlays for like/nope */}
                <motion.div style={{ opacity: likeOpacity }} className="absolute top-8 right-8 pointer-events-none">
                    <div className="border-4 border-green-500 text-green-500 p-2 rounded-lg transform rotate-12 bg-black/40 backdrop-blur-sm">
                        <Heart size={48} className="fill-green-500" />
                    </div>
                </motion.div>
                
                <motion.div style={{ opacity: nopeOpacity }} className="absolute top-8 left-8 pointer-events-none">
                    <div className="border-4 border-primary text-primary p-2 rounded-lg transform -rotate-12 bg-black/40 backdrop-blur-sm">
                        <X size={48} />
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}
