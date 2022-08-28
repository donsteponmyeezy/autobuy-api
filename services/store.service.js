const {
  createCloseAccountInstruction,
  createTransferInstruction,
  createAssociatedTokenAccountInstruction,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} = require("@solana/spl-token");
const {
  Keypair,
  PublicKey,
  clusterApiUrl,
  Connection,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
} = require("@solana/web3.js");
const base58 = require("bs58");
const { network, vault: vaultAddress, payoutPrivateKey } = require("../config");
const CatalogService = require("./catalog.service");

const keypair = Keypair.fromSecretKey(
  new Uint8Array(JSON.parse(payoutPrivateKey))
);
const vault = new PublicKey(vaultAddress);

class StoreService {
  getWalletPubkey() {
    return keypair.publicKey.toBase58();
  }

  getConnection() {
    // You can also provide a custom RPC endpoint.
    const endpoint = clusterApiUrl(network);
    return new Connection(endpoint);
  }

  async sell(userAddress, mintsAddress) {
    const catalogService = new CatalogService();
    const prices = catalogService.getPrices(mintsAddress);

    if (prices.some((p) => !p || p < 0)) {
      throw new Error("No deals for any of these items");
    }

    const user = new PublicKey(userAddress);

    const instructions = [];

    const connection = this.getConnection();

    for (const mintAddress of mintsAddress) {
      const mint = new PublicKey(mintAddress);
      let [destinationTokenAccount] = await PublicKey.findProgramAddress(
        [vault.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()],
        ASSOCIATED_TOKEN_PROGRAM_ID
      );
      // check if vault token account exists, else create it
      const vaultTokenAccounts = await connection.getParsedTokenAccountsByOwner(
        vault,
        {
          programId: TOKEN_PROGRAM_ID,
        }
      );
      const vaultTokenAccount = vaultTokenAccounts.value.find(
        (a) => a.account.data.parsed.info.mint === mintAddress
      );
      if (vaultTokenAccount) {
        destinationTokenAccount = vaultTokenAccount.pubkey;
      } else {
        console.info(destinationTokenAccount.toBase58(), vaultTokenAccount);
        instructions.push(
          createAssociatedTokenAccountInstruction(
            user,
            destinationTokenAccount,
            vault,
            mint
          )
        );
      }

      const [sourceTokenAccount] = await PublicKey.findProgramAddress(
        [user.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()],
        ASSOCIATED_TOKEN_PROGRAM_ID
      );
      // transfer nft from user to vault
      instructions.push(
        createTransferInstruction(
          sourceTokenAccount,
          destinationTokenAccount,
          user,
          1
        )
      );

      // close user token account
      instructions.push(
        createCloseAccountInstruction(sourceTokenAccount, user, user)
      );
    }

    // transfer SOL from keypair to user
    const price = prices.reduce((res, p) => res + p, 0);
    instructions.push(
      SystemProgram.transfer({
        fromPubkey: keypair.publicKey,
        toPubkey: user,
        lamports: Math.floor(price * LAMPORTS_PER_SOL),
      })
    );

    const transaction = new Transaction();
    transaction.add(...instructions);
    transaction.recentBlockhash = (
      await connection.getLatestBlockhash()
    ).blockhash;
    transaction.feePayer = user;
    await transaction.partialSign(keypair);

    const serialized = transaction.serialize({ requireAllSignatures: false });
    const encoded = base58.encode(serialized);

    return { serialized: encoded };
  }
}

module.exports = StoreService;
