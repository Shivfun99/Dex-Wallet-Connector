import React, { useState, useCallback } from "react";
import {
  ConnectionProvider,
  WalletProvider,
  useWallet,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider, WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
} from "@solana/wallet-adapter-wallets";
import {
  clusterApiUrl,
  PublicKey,
  LAMPORTS_PER_SOL,
  Connection,
} from "@solana/web3.js";
import "@solana/wallet-adapter-react-ui/styles.css";

const network = "devnet";
const endpoint = clusterApiUrl(network);

function DevnetInner() {
  const { publicKey } = useWallet();
  const [airdropAmount, setAirdropAmount] = useState("1");
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(false);

  const refreshBalance = useCallback(async () => {
    if (!publicKey) return;
    try {
      const connection = new Connection(endpoint, "confirmed");
      const bal = await connection.getBalance(publicKey);
      setBalance(bal / LAMPORTS_PER_SOL);
    } catch (error) {
      console.error("Error fetching balance:", error);
    }
  }, [publicKey]);

  const handleAirdrop = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    try {
      const connection = new Connection(endpoint, "confirmed");
      const signature = await connection.requestAirdrop(
        new PublicKey(publicKey),
        parseFloat(airdropAmount) * LAMPORTS_PER_SOL
      );

      // Confirm the transaction properly using latest blockhash
      const latestBlockhash = await connection.getLatestBlockhash();
      await connection.confirmTransaction(
        {
          signature,
          ...latestBlockhash,
        },
        "confirmed"
      );

      await refreshBalance();
      alert(`✅ Airdrop of ${airdropAmount} SOL successful!`);
    } catch (error) {
      console.error("Airdrop failed:", error);
      alert("❌ Airdrop failed, please try again.");
    } finally {
      setLoading(false);
    }
  }, [publicKey, airdropAmount, refreshBalance]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1e] text-white">
      <div className="bg-[#0f172a] p-8 rounded-2xl shadow-lg w-[400px] border border-[#1e293b]">
        <h1 className="text-3xl font-bold mb-3">Devnet</h1>
        <p className="text-gray-300 mb-6">
          Connect Your Wallet
        </p>

        {/* Wallet Button & Refresh */}
        <div className="flex items-center gap-3 mb-6">
          <WalletMultiButton className="bg-[#6d28d9] hover:bg-[#7c3aed] text-white font-bold px-4 py-2 rounded-lg transition" />
          <button
            onClick={refreshBalance}
            disabled={!publicKey}
            className="bg-[#1e293b] text-white px-4 py-2 rounded-lg hover:bg-[#334155] transition"
          >
            Refresh
          </button>
        </div>

        {/* Balance */}
        {publicKey && (
          <p className="text-green-400 mb-4">
            Balance: {balance !== null ? `${balance} SOL` : "Fetching..."}
          </p>
        )}

        {/* Airdrop */}
        <div className="mb-4">
          <label className="block text-gray-400 mb-2">Airdrop (SOL)</label>
          <input
            type="number"
            value={airdropAmount}
            onChange={(e) => setAirdropAmount(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-[#0a0f1e] border border-[#1e293b] focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <button
          onClick={handleAirdrop}
          disabled={!publicKey || loading}
          className="w-full py-3 rounded-lg bg-gradient-to-r from-green-400 to-purple-500 text-white font-bold text-lg hover:opacity-90 transition"
        >
          {loading ? "Processing..." : "Airdrop"}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const wallets = [new PhantomWalletAdapter(), new SolflareWalletAdapter()];

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <DevnetInner />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
