import type { Connection } from "@solana/web3.js"

export async function isTransactionExpired(
    connection: Connection,
    lastValidBlockHeight: string,
): Promise<boolean> {
    const currentBlockHeight = await connection.getBlockHeight("confirmed")

    return BigInt(currentBlockHeight) > BigInt(lastValidBlockHeight)
}
