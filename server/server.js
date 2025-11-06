const mongoose = require('mongoose');
const Document = require('./Document.js');
require('dotenv').config();

const db = process.env.MONGODB_URI;
mongoose.connect(db, { useNewUrlParser: true, useUnifiedTopology: true })


const io = require('socket.io')(3001, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"],
    }
})

const defaulutValue = "Start writing your document...";

io.on('connection', socket => {
    socket.on('get-document', async documentId => {
        const document = await findOrCreateDocument(documentId);
        socket.join(documentId);
        socket.emit('load-document', document.data);

        socket.on('send-changes', delta => {
            socket.broadcast.to(documentId).emit('receive-changes', delta);
        });

        socket.on('save-document', async data => {
            await Document.findByIdAndUpdate(documentId, { data });
        });

        socket.on("save-document", async data => {
            await Document.findByIdAndUpdate(documentId, { data });
        })
    });
})

async function findOrCreateDocument(id) {
    if (!id) return;

    const document = await Document.findById(id)
    if (document) return document;
    return await Document.create({ _id: id, data: defaulutValue });
};