"use client"

import { useState } from "react"
import { useDebounce } from "@/hooks/useDebounce"
import { useTokenSearch } from "@/hooks/useTokenSearch"
import type { Token } from "@/types/token"

interface TokenSelectorProps {
    selectedToken: Token | null
    onSelect: (token: Token) => void
}

export function TokenSelector({ selectedToken, onSelect }: TokenSelectorProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [search, setSearch] = useState("")

    const debouncedSearch = useDebounce(search)

    const { data, isLoading, isError } = useTokenSearch(
        isOpen ? debouncedSearch : "",
    )

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="rounded-xl border px-4 py-2"
            >
                {selectedToken?.symbol ?? "Select token"}
            </button>

            {isOpen && (
                <div className="absolute z-10 mt-2 w-80 rounded-xl border bg-white p-4 text-black shadow-lg">
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search token..."
                        className="w-full rounded-lg border p-2"
                    />

                    {isLoading && <p>Loading...</p>}
                    {isError && <p>Failed to load tokens</p>}

                    <div className="mt-3 max-h-64 overflow-y-auto">
                        {data?.map((token) => (
                            <button
                                type="button"
                                key={token.id}
                                onClick={() => {
                                    onSelect(token)
                                    setIsOpen(false)
                                    setSearch("")
                                }}
                                className="flex w-full flex-col rounded-lg p-3 text-left hover:bg-gray-100"
                            >
                                <span className="font-semibold">
                                    {token.symbol}
                                </span>

                                <span className="text-sm">{token.name}</span>

                                <span className="text-xs break-all text-gray-500">
                                    {token.id}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
