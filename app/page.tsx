import { SwapForm } from "@/components/swap/SwapForm"
import { WalletConnectButton } from "@/components/wallet/WalletConnectButton"
import { WalletInfo } from "@/components/wallet/WalletInfo"

export default function Home() {
    return (
        <main className="min-h-screen p-6 space-y-4">
            <header className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Jupiter Swap</h1>
                <WalletConnectButton />
            </header>
            <WalletInfo />
            <SwapForm />
        </main>
    )
}
