import User from "../models/userModel.js";
import FormData from 'form-data';
import axios from 'axios';

export const generateImage = async (req, res) => {
    try {
        const userId = req.user;
        const { prompt } = req.body;

        const user = await User.findById(userId);
        console.log("User credit:", user.creditbalance);

        if (!user || !prompt) {
            return res.json({ success: false, message: "User not found or prompt missing" });
        }

        if (user.creditbalance <= 0) {
            return res.json({ 
                success: false, 
                message: "Insufficient Credits, Please recharge", 
                creditbalance: user.creditbalance 
            });
        }

        const formData = new FormData();
        formData.append("prompt", prompt);
        console.log("API KEY FROM ENV:", process.env.CLIPDROP_API_KEY);


        const { data } = await axios.post(
            "https://api.clipdrop.co/text-to-image/v1",
            formData,
            {
                headers: {
                    "x-api-key": process.env.CLIPDROP_API_KEY,
                    ...formData.getHeaders()
                },
                responseType: "arraybuffer",
            }
        );

        const base64Image = Buffer.from(data).toString("base64");
        const resultImage = `data:image/png;base64,${base64Image}`;

        await User.findByIdAndUpdate(user._id, {
            creditbalance: user.creditbalance - 1
        });

        res.json({
            success: true,
            message: "Image generated successfully",
            creditbalance: user.creditbalance - 1,
            resultImage
        });

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};
