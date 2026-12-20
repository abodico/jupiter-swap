import { useSolBalance } from "./useSolBalance"
import { useTokenBalances } from "./useTokenBalances"
import { NATIVE_MINT } from "@solana/spl-token"

export function useTokenBalance(mint?: string) {
    const solBalance = useSolBalance()
    const tokenBalances = useTokenBalances()

    if (mint === NATIVE_MINT.toBase58()) {
        return {
            balance: BigInt(solBalance.data?.lamports ?? "0"),
            isLoading: solBalance.isLoading,
            isError: solBalance.isError,
            isSuccess: solBalance.isSuccess,
        }
    }

    const balance =
        tokenBalances.data
            ?.filter((token) => token.mint === mint)
            .reduce((total, token) => total + BigInt(token.amount), 0n) ?? 0n

    return {
        balance,
        isLoading: tokenBalances.isLoading,
        isError: tokenBalances.isError,
        isSuccess: tokenBalances.isSuccess,
    }
}
