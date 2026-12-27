import { PublicKey, VersionedTransaction } from "@solana/web3.js"
import bs58 from "bs58"

export function deserializeTransaction(
    serializedTransaction: string,
): VersionedTransaction {
    if (!serializedTransaction) {
        throw new Error("Transaction is missing")
    }

    const transactionBytes = Buffer.from(serializedTransaction, "base64")

    return VersionedTransaction.deserialize(transactionBytes)
}

export function serializeTransaction(
    transaction: VersionedTransaction,
): string {
    return Buffer.from(transaction.serialize()).toString("base64")
}

export function validateTransaction(
    transaction: VersionedTransaction,
    walletPublicKey: PublicKey,
): void {
    const { message } = transaction

    const requiredSigners = message.staticAccountKeys.slice(
        0,
        message.header.numRequiredSignatures,
    )

    const isRequiredSigner = requiredSigners.some((signer) =>
        signer.equals(walletPublicKey),
    )

    if (!isRequiredSigner) {
        throw new Error("Connected wallet is not a required signer")
    }

    if (!message.recentBlockhash) {
        throw new Error("Transaction blockhash is missing")
    }

    if (message.compiledInstructions.length === 0) {
        throw new Error("Transaction contains no instructions")
    }
}

export function getTransactionSignature(
    transaction: VersionedTransaction,
): string | null {
    const signature = transaction.signatures[0]

    if (!signature) {
        return null
    }

    const isUnsigned = signature.every((byte) => byte === 0)

    if (isUnsigned) {
        return null
    }

    return bs58.encode(signature)
}
