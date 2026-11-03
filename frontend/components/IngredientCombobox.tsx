"use client";

import { useState, useEffect, useRef, useId, useCallback } from "react";
import { Search, CheckCircle2, AlertCircle, X, Loader2, Sparkles } from "lucide-react";

interface IngredientComboboxProps {
    value: string;
    onChange: (value: string) => void;
    onValidityChange?: (isValid: boolean) => void;
    autoFocus?: boolean;
    disabled?: boolean;
    placeholder?: string;
    id?: string;
}

export default function IngredientCombobox({
    value,
    onChange,
    onValidityChange,
    autoFocus = false,
    disabled = false,
    placeholder = "Type to search ingredient (e.g. olive oil, eggs)...",
    id
}: IngredientComboboxProps) {
    const generatedId = useId();
    const inputId = id || generatedId;
    const listboxId = `${inputId}-listbox`;

    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState(value);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isValid, setIsValid] = useState<boolean>(false);
    const [hasCheckedValidity, setHasCheckedValidity] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    // Synchronize query with external value if changed from outside (e.g. edit modal opening)
    useEffect(() => {
        setQuery(value);
    }, [value]);

    // Check validity whenever query changes
    const checkValidity = useCallback(async (nameToCheck: string) => {
        const trimmed = nameToCheck.trim();
        if (!trimmed) {
            setIsValid(false);
            setHasCheckedValidity(true);
            onValidityChange?.(false);
            return;
        }

        try {
            const res = await fetch(`/api/ingredients?validate=${encodeURIComponent(trimmed)}`);
            if (res.ok) {
                const data = await res.json();
                setIsValid(data.valid);
                setHasCheckedValidity(true);
                onValidityChange?.(data.valid);
            }
        } catch {
            setIsValid(false);
            onValidityChange?.(false);
        }
    }, [onValidityChange]);

    // Fetch suggestions with debounce
    useEffect(() => {
        let isCurrent = true;
        const trimmed = query.trim();

        // Trigger validity check
        const valTimer = setTimeout(() => {
            checkValidity(trimmed);
        }, 150);

        // Fetch suggestions
        setIsLoading(true);
        const searchTimer = setTimeout(async () => {
            try {
                const res = await fetch(`/api/ingredients?q=${encodeURIComponent(trimmed)}&limit=30`);
                if (res.ok && isCurrent) {
                    const data = await res.json();
                    setSuggestions(data.results || []);
                    setHighlightedIndex(-1);
                }
            } catch (err) {
                console.error("Error fetching ingredient suggestions:", err);
            } finally {
                if (isCurrent) {
                    setIsLoading(false);
                }
            }
        }, 120);

        return () => {
            isCurrent = false;
            clearTimeout(valTimer);
            clearTimeout(searchTimer);
        };
    }, [query, checkValidity]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Scroll highlighted item into view
    useEffect(() => {
        if (highlightedIndex >= 0 && listRef.current) {
            const itemElement = listRef.current.children[highlightedIndex] as HTMLElement;
            if (itemElement) {
                itemElement.scrollIntoView({ block: "nearest" });
            }
        }
    }, [highlightedIndex]);

    const handleSelect = (ingredient: string) => {
        setQuery(ingredient);
        onChange(ingredient);
        setIsValid(true);
        setHasCheckedValidity(true);
        onValidityChange?.(true);
        setIsOpen(false);
        setHighlightedIndex(-1);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setQuery(val);
        onChange(val);
        setIsOpen(true);
    };

    const handleClear = () => {
        setQuery("");
        onChange("");
        setIsValid(false);
        setHasCheckedValidity(true);
        onValidityChange?.(false);
        inputRef.current?.focus();
        setIsOpen(true);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            setIsOpen(true);
            return;
        }

        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                setHighlightedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : 0));
                break;
            case "ArrowUp":
                e.preventDefault();
                setHighlightedIndex(prev => (prev > 0 ? prev - 1 : suggestions.length - 1));
                break;
            case "Enter":
                if (isOpen && highlightedIndex >= 0 && suggestions[highlightedIndex]) {
                    e.preventDefault();
                    handleSelect(suggestions[highlightedIndex]);
                }
                break;
            case "Escape":
                setIsOpen(false);
                break;
        }
    };

    // Helper to highlight search query within suggestion text
    const renderHighlightedText = (text: string, highlight: string) => {
        if (!highlight.trim()) return <span>{text}</span>;
        const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
        const parts = text.split(regex);
        return (
            <span>
                {parts.map((part, i) =>
                    regex.test(part) ? (
                        <strong key={i} className="text-primary font-semibold underline decoration-primary/40 underline-offset-2">
                            {part}
                        </strong>
                    ) : (
                        <span key={i}>{part}</span>
                    )
                )}
            </span>
        );
    };

    return (
        <div ref={containerRef} className="relative w-full">
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                    <Search className="w-4 h-4 opacity-70" />
                </div>

                <input
                    ref={inputRef}
                    id={inputId}
                    type="text"
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-controls={listboxId}
                    aria-autocomplete="list"
                    aria-haspopup="listbox"
                    autoComplete="off"
                    autoFocus={autoFocus}
                    disabled={disabled}
                    required
                    placeholder={placeholder}
                    value={query}
                    onChange={handleInputChange}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    className={`w-full bg-surface-container-highest border py-3 pl-10 pr-20 rounded-xl text-on-surface placeholder-on-surface-variant/70 text-sm transition-all outline-none ${
                        hasCheckedValidity && query.trim()
                            ? isValid
                                ? "border-secondary focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                                : "border-error focus:border-error focus:ring-2 focus:ring-error/20"
                            : "border-outline-variant/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
                    }`}
                />

                <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-1.5">
                    {isLoading && <Loader2 className="w-4 h-4 animate-spin text-primary" />}

                    {query.trim() && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="p-1 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                            aria-label="Clear input"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}

                    {hasCheckedValidity && query.trim() && !isLoading && (
                        isValid ? (
                            <div title="Verified ingredient" className="text-secondary flex items-center">
                                <CheckCircle2 className="w-4 h-4" />
                            </div>
                        ) : (
                            <div title="Ingredient not found in approved list" className="text-error flex items-center">
                                <AlertCircle className="w-4 h-4" />
                            </div>
                        )
                    )}
                </div>
            </div>

            {/* Validation helper status badge */}
            <div className="mt-1.5 flex items-center justify-between px-1 text-xs">
                {query.trim() ? (
                    isValid ? (
                        <span className="text-secondary font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verified pantry ingredient
                        </span>
                    ) : (
                        <span className="text-error font-medium flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Must select an ingredient from the list below
                        </span>
                    )
                ) : (
                    <span className="text-on-surface-variant/70 text-[11px]">
                        Select an ingredient from the verified database
                    </span>
                )}
            </div>

            {/* Suggestions Dropdown List */}
            {isOpen && (
                <div className="absolute z-50 left-0 right-0 mt-2 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl shadow-xl overflow-hidden backdrop-blur-md animate-in fade-in zoom-in-95 duration-150">
                    <div className="p-2.5 bg-surface-container-high/60 border-b border-outline-variant/30 flex items-center justify-between text-xs text-on-surface-variant font-medium">
                        <span className="flex items-center gap-1">
                            {query.trim() ? (
                                <>Matching Ingredients ({suggestions.length})</>
                            ) : (
                                <>
                                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                                    Popular Pantry Staples
                                </>
                            )}
                        </span>
                        <span className="text-[11px] text-on-surface-variant/70">
                            Use ↑↓ and Enter
                        </span>
                    </div>

                    <ul
                        ref={listRef}
                        id={listboxId}
                        role="listbox"
                        className="max-h-60 overflow-y-auto p-1.5 divide-y divide-outline-variant/15 text-sm"
                    >
                        {suggestions.length === 0 && !isLoading && (
                            <li className="p-4 text-center text-on-surface-variant text-xs flex flex-col items-center gap-1">
                                <AlertCircle className="w-5 h-5 text-error/80" />
                                <span className="font-semibold text-on-surface">No matching ingredients found</span>
                                <span className="text-on-surface-variant/80">
                                    You can only add ingredients verified in the pantry database.
                                </span>
                            </li>
                        )}

                        {suggestions.map((item, index) => {
                            const isSelected = item.toLowerCase() === query.trim().toLowerCase();
                            const isHighlighted = index === highlightedIndex;

                            return (
                                <li
                                    key={item}
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => handleSelect(item)}
                                    onMouseEnter={() => setHighlightedIndex(index)}
                                    className={`px-3 py-2.5 rounded-xl cursor-pointer flex items-center justify-between transition-colors ${
                                        isHighlighted
                                            ? "bg-surface-container-highest text-primary font-medium"
                                            : isSelected
                                            ? "bg-surface-container-high text-on-surface font-medium"
                                            : "hover:bg-surface-container text-on-surface"
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-2 h-2 rounded-full bg-primary/60 shrink-0" />
                                        <span>{renderHighlightedText(item, query.trim())}</span>
                                    </div>

                                    {isSelected && (
                                        <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}
