import { forward } from "@ngrok/ngrok";

async function main() {
  const authtoken = process.env.NGROK_AUTHTOKEN;

  if (authtoken) {
    console.log("Starting ngrok tunnel...");
    try {
      const listener = await forward({
        addr: 3000,
        authtoken: authtoken,
      });
      const url = listener.url();
      if (url) {
        process.env.QSTASH_URL = url;
        console.log(`\n> ngrok tunnel established: ${url}`);
        console.log(`> QSTASH_URL environment variable overridden.\n`);
      }
    } catch (error) {
      console.error("> Failed to start ngrok tunnel:", error);
    }
  } else {
    console.log("> NGROK_AUTHTOKEN not found, skipping ngrok integration.");
  }

  console.log("> Starting Next.js dev server...");
  Bun.spawn(["bun", "run", "next", "dev"], {
    stdio: ["inherit", "inherit", "inherit"],
    env: process.env,
  });
}

main().catch(console.error);
