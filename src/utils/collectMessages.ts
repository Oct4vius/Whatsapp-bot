import fs from "fs";
import { Message } from "whatsapp-web.js";
import { uploadImageToImgur } from "./imgur.utilts";

export const collectMessage = async (message: Message) => {
  const contact = await message.getContact();

  fs.appendFileSync(
    "training.txt",
    `${contact.name}: ${cleanData(message.body)}\n`
  );

  if (!message.hasMedia) return;

  const media = await message.downloadMedia();

  await uploadImageToImgur(media.data);

};

const cleanData = (msgContent: string) => {
  return msgContent.replace(/[^\x00-\x7F]/g, "");
};
