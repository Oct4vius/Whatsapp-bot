import axios from "axios";

export const uploadImageToImgur = async (
  base64Data: string,
) => {
  try {
    const response = await axios.post(
      "https://api.imgur.com/3/upload",
      {
        image: base64Data,
        type: "base64",
      },
      {
        headers: {
          Authorization: `Client-ID ${process.env.IMGUR_CLIENT_ID!}`,
        },
      }
    );

    return response.data.data.link;
  
  } catch (error) {
    console.error("Error uploading image to Imgur:", error);
    return null;
  }
};
