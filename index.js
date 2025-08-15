const express = require('express');
const dotenv = require('dotenv');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');


dotenv.config();
const app = express();
app.use(express.json());


const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,})
  const model= async (contents) => await genAI.models.generateContent({
    model: 'gemini-2.0-flash',
    contents
    })
const upload = multer({ dest: 'uploads/' });

app.post('/generate-text', async(req, res) => {
    const { prompt } = req.body;
    try {
        const hasil = await model(prompt);
        res.json({output: hasil.text});
    } catch (error) {
        res.status(500).json({ error: error.message })
    }finally{
        fs.unlinkSync(filePath)
    }
})

const imageToGenerativePart = (filePath) => ({
    inlineData: {
        data: fs.readFileSync(filePath).toString('base64'),
        mimeType: 'image/png',  
    }
})

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    const prompt = req.body.prompt || 'Describe gambar ini';
    const imagePath = imageToGenerativePart(req.file.path);
    try {
        const hasil = await model([prompt, imagePath])
        res.json({ output: hasil.text });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
    finally {
        fs.unlinkSync(filePath);
    }
});

app.post('/generate-from-document', upload.single('document'), async(req,res) => {
    const filePath = req.file.path
    const buffer = fs.readFileSync(filePath)
    const base64Doc = buffer.toString('base64')
    const mimeType = req.file.mimetype

    try {
        const documentPart = {
            inlineData: {
                data: base64Doc,
                mimeType
            }
        }

        const result = await model([
            'Analyse this document:',
            documentPart
        ])
        res.json({ output: result.text })
    } catch (error) {
        res.status(500).json({ error: error.message })
    } finally {
        fs.unlinkSync(filePath)
    }
    
})

app.post('/generate-from-audio', upload.single('audio'), async(req, res)=> {
    const audioBuffer = fs.readFileSync(req.file.path)
    const audioPath = audioBuffer.toString('base64')
    const audioPart = {
        inlineData: {
            data: audioPath,
            mimeType: req.file.mimetype, // Ganti dengan tipe MIME yang sesuai
        }
    }
    try {
        const hasil = await model(['Transkrip audio ini:', audioPart])
        res.json({ output: hasil.text });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
    finally {
        fs.unlinkSync(filePath);
    }

})
    
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Gemini berhasil dijalankan pada: ${PORT}`);
})