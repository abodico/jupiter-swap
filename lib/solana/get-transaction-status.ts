import type { Connection } from "@solana/web3.js"
import type { TransactionStatus } from "@/types/transaction-status"

export async function getTransactionStatus(
    connection: Connection,
    signature: string,
): Promise<TransactionStatus> {
    const response = await connection.getSignatureStatuses([signature], {
        searchTransactionHistory: true,
    })

    const status = response.value[0]

    if (!status) {
        return "not-found"
    }

    if (status.err) {
        return "failed"
    }

    return status.confirmationStatus ?? "processed"
}
