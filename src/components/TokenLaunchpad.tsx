import { createInitializeMint2Instruction, getMinimumBalanceForRentExemptAccount, MINT_SIZE, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Keypair, SystemProgram, Transaction } from "@solana/web3.js";
import { useState } from "react"

export function TokenLaunchPad() {
    const [name, setName] = useState("");
    const [symbol, setSymbol] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [initialSupply, setInitialSupply] = useState(0);

    const { connection } = useConnection();
    const wallet = useWallet();

    const createToken = async () => {
        console.log({
            name,
            symbol,
            imageUrl,
            initialSupply
        })

        if(!wallet.publicKey) {
            alert("Wallet not connected");
            return;
        }

        const mintKeypair = Keypair.generate();
        const lamports = await getMinimumBalanceForRentExemptAccount(connection);

        const transaction = new Transaction().add(
            SystemProgram.createAccount({
                fromPubkey: wallet.publicKey,
                newAccountPubkey: mintKeypair.publicKey,
                space: MINT_SIZE,
                lamports,
                programId: TOKEN_PROGRAM_ID,
            }),
            createInitializeMint2Instruction(mintKeypair.publicKey, 9, wallet.publicKey, wallet.publicKey, TOKEN_PROGRAM_ID)
        );

        transaction.feePayer = wallet.publicKey;
        transaction.recentBlockhash = (await connection.getRecentBlockhash()).blockhash;
        transaction.partialSign(mintKeypair);

        await wallet.sendTransaction(transaction, connection);
        console.log("Created token:", mintKeypair.publicKey.toBase58());
    }

    return (
        <div>
            <h1>Token Launch Pad</h1>
            <div className="flex flex-col gap-2">
            <input type="text" placeholder="Name" onChange={(e) => setName(e.target.value)}/>
            <input type="text" placeholder="Symbol" onChange={(e) => setSymbol(e.target.value)} />
            <input type="text" placeholder="Image URL" onChange={(e) => setImageUrl(e.target.value)}/>
            <input type="text" placeholder="Initial Supply" onChange={(e) => setInitialSupply(parseInt(e.target.value))} />
            <button onClick={createToken}>Create Token</button>
            </div>
        </div>
    )
}