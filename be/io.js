import { Server } from "socket.io";

const io = new Server({
    cors:{
        origin:"*"
    }
});

const socket = io.on("connection",(socket)=>{
    console.log(socket.id);
    
    return socket
})
// Start the server
io.listen(8000);
console.log(`Web Socket Server is running on 8000`);

// --- ADD THIS BLOCK TO FIX THE ISSUE ---

// logic to close the server gracefully
function cleanup() {
    console.log('\nClosing server...');
    io.close(() => {
        console.log('Server closed. Port 8000 released.');
        process.exit(0); // Exit the process successfully
    });
}

// Catch "Ctrl + C" (SIGINT)
process.on('SIGINT', cleanup);

// Catch "kill pid" (SIGTERM)
process.on('SIGTERM', cleanup);

// ---------------------------------------

export default socket;
