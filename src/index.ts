import { Client, GroupChat, LocalAuth, Message } from "whatsapp-web.js";
import qrTerminal from "qrcode-terminal";
import openAi from "openai";
import { config } from "dotenv";
import { collectMessage } from "./utils/collectMessages";
import { sendMessageToOpenAI } from "./utils/openai.utils";

config();

export const openAiClient = new openAi({
  apiKey: process.env.OPENAI_API_KEY_PROJ,
});

const client = new Client({
  authStrategy: new LocalAuth({
    dataPath: "sessionsStored",
  }),
});

client.on("qr", (qr) => {
  qrTerminal.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("Client is ready!");
});

client.on("message_create", async (msg: Message) => {
  const chat = await msg.getChat() as GroupChat;
  console.log({ id :chat.id, name: chat.name, participants: chat.participants });
  // if (!chat.isGroup) return;

  // 18298796451-1521205334@g.us
  // 120363369151746369@g.us
  // 18492561529-1596500981@g.us

  if (chat.id._serialized !== "18492561529-1596500981@g.us") return;

  if ("@everyone" === msg.body) {
    messages[msg.body](msg);
  }

  const constact = await msg.getContact();

  console.log(`${constact.name}: ${msg.body} from ${chat.name}`);

  collectMessage(msg);

  const msgSplited = msg.body.split(" ");

  if (msgSplited[0] === "@") {
    msg.body = msgSplited.slice(1).join(" ");
    const response = await sendMessageToOpenAI(msg);
    msg.reply(response || "Ke");
  }
});

const messages: Record<string, (msg: Message) => Promise<void>> = {
  "@everyone": async (msg: Message) => {
    const chat = (await msg.getChat()) as GroupChat;

    const members = chat.participants;

    let message: string = "";
    const mentions: string[] = [];

    members.forEach((mem) => {
      message += `@${mem.id.user} `;
      mentions.push(mem.id._serialized);
    });

    chat.sendMessage(message, {
      mentions,
    });
  },
};

client.initialize();
