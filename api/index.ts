import 'dotenv/config';
import express from 'express';
import { registerBackend } from '../backend/app';

const app = express();
registerBackend(app);

export default app;