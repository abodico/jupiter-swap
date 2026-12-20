export function parseTokenAmount(value: string, decimals: number): bigint {
    if (!/^\d+(\.\d+)?$/.test(value)) {
        throw new Error("Invalid amount")
    }

    const [whole, fraction = ""] = value.split(".")

    if (fraction.length > decimals) {
        throw new Error("Too many decimal places")
    }

    const amount = BigInt(whole + fraction.padEnd(decimals, "0"))

    if (amount <= 0n || amount > 18446744073709551615n) {
        throw new Error("Amount out of range")
    }

    return amount
}

export function formatTokenAmount(amount: string, decimals: number): string {
    const value = amount.padStart(decimals + 1, "0")

    if (decimals === 0) return value

    const whole = value.slice(0, -decimals)
    const fraction = value.slice(-decimals).replace(/0+$/, "")

    return fraction ? `${whole}.${fraction}` : whole
}
