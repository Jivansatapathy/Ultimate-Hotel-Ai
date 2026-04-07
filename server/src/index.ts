import app from './app.js';

const PORT = process.env.PORT || 3001;

const startServer = () => {
    try {
        app.listen(PORT, () => {
            console.log(`
🚀 Backend Server Running!
📡 URL: http://localhost:${PORT}
🔗 Health: http://localhost:${PORT}/api/health
🛠️ Mode: ${process.env.NODE_ENV || 'development'}
      `);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
