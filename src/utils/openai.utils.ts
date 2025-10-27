import fs from "fs";
import { openAiClient } from "..";
import {
  ChatCompletionContentPart,
  ChatCompletionMessageParam,
} from "openai/resources/chat/completions";
import { Message } from "whatsapp-web.js";
import { uploadImageToImgur } from "./imgur.utilts";

export const sendMessageToOpenAI = async (userMessage: Message) => {
  const trainingData = fs.readFileSync("messages.txt", "utf-8");

  const newPromt = `
  Tu nombre es: "El bot" y estas en un grupo de whatsapp.
  Los mensajes los vas a recebir en dos partes la primera va ser el nombre de la persona que envio el mansaje encerrado en "[]", y
  la segunda va a hacer el mensaje que envio el usuario (Ej: [Octavio]: Hola como estan?) y a ese mensaje es al que vas a responder teniendo en cuenta el nombre de la persona.
  responde con sutilidad, amabilidad y con humor

  Estos son los ultimos mensajes que se han enviado anteriormente:

  ${trainingData}

  Ahora responde y recuerda las cosas que se han dicho al siguiente mensaje:
  
  `

  const contact = await userMessage.getContact();

  const hasMedia = userMessage.hasMedia;

  const msg = `[${contact.name}]: ${userMessage.body}`;

  const messages: ChatCompletionMessageParam[] = [
    { role: "system", content: newPromt },
    { role: "user", content: [{ type: "text", text: msg }] },
  ];

  if (hasMedia) {

    const media = await userMessage.downloadMedia();

    const imageUrl = await uploadImageToImgur(media.data);

    (messages[1].content as ChatCompletionContentPart[]).push({
      type: "image_url",
      image_url: {
        url: imageUrl,
      },
    });
  }

  try {
    const response = await openAiClient.chat.completions.create({
      model: "gpt-4o-mini",
      messages: messages,
    });

    return response.choices[0].message.content ? `${response.choices[0].message.content}` : null;
  } catch (error) {
    console.error(error);
    return "Se acaban lo cualto :(";
  }
};
