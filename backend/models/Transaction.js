import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
    user_id: { type: String, required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    category: { type: String, required: true },
    created_at: { type: Date, default: Date.now }
});

export default mongoose.model('Transaction', transactionSchema);