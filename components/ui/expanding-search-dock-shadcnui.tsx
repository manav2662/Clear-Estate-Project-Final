import React, { useState, useRef, useEffect, KeyboardEvent, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { Input } from "@/components/ui/input"

interface ExpandingSearchDockProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export function ExpandingSearchDock({ 
  placeholder = "Search...", 
  onSearch,
  onFocus,
  onBlur
}: ExpandingSearchDockProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localQuery, setLocalQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const collapseTimerRef = useRef<NodeJS.Timeout | null>(null);

  const collapse = useCallback(() => {
    setIsExpanded(false);
    setLocalQuery("");
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (collapseTimerRef.current) {
      clearTimeout(collapseTimerRef.current);
    }
    
    // Only set timer if expanded and not focused
    if (isExpanded && !isFocused) {
      collapseTimerRef.current = setTimeout(() => {
        collapse();
      }, 2500);
    }
  }, [isExpanded, isFocused, collapse]);

  const handleInteraction = () => {
    resetInactivityTimer();
  };

  useEffect(() => {
    resetInactivityTimer();
    return () => {
      if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
    };
  }, [resetInactivityTimer]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        collapse();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [collapse]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && isExpanded) {
        collapse();
      }
    };
    
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isExpanded, collapse]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(localQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [localQuery, onSearch]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch(localQuery);
    }
    if (e.key === 'Escape') {
      collapse();
    }
  };

  const internalOnFocus = () => {
    setIsFocused(true);
    if (onFocus) onFocus();
  };

  const internalOnBlur = () => {
    setIsFocused(false);
    if (onBlur) onBlur();
  };

  return (
    <div 
      ref={containerRef}
      className="relative flex items-center justify-end w-full h-[60px] max-w-xl ml-auto"
      onMouseMove={handleInteraction}
      onTouchStart={handleInteraction}
    >
      <AnimatePresence initial={false}>
        {isExpanded ? (
          <motion.div
            key="expanded"
            initial={{ width: 48, opacity: 0 }}
            animate={{ width: "100%", opacity: 1 }}
            exit={{ width: 48, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="absolute right-0 h-full flex items-center z-10 origin-right"
          >
            <Search className="absolute left-4 w-5 h-5 text-muted-foreground z-10 pointer-events-none" />
            <Input
              ref={inputRef}
              placeholder={placeholder}
              value={localQuery}
              onChange={(e) => {
                setLocalQuery(e.target.value);
                handleInteraction();
              }}
              onFocus={internalOnFocus}
              onBlur={internalOnBlur}
              onKeyDown={handleKeyDown}
              className="pl-12 pr-12 w-full h-[60px] bg-secondary/50 border-border/50 focus:border-primary focus:orange-glow-sm text-white placeholder:text-muted-foreground rounded-xl"
            />
            <button
              onClick={collapse}
              className="absolute right-3 p-2 hover:bg-secondary rounded-full text-muted-foreground transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="collapsed"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setIsExpanded(true);
              setTimeout(() => inputRef.current?.focus(), 100);
            }}
            className="absolute right-0 p-3 shadow-lg bg-secondary/50 hover:bg-secondary border border-border/50 hover:border-primary/50 text-white rounded-full transition-colors hover:orange-glow-sm z-10 flex items-center justify-center shrink-0"
            style={{ width: "48px", height: "48px" }}
          >
            <Search className="w-5 h-5 shrink-0" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
