import mongoose from 'mongoose';

const ItemSchema = new mongoose.Schema({
  name:   { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0.01 },
});

const ExpenseSchema = new mongoose.Schema({
  userId:   { type: String, required: true, index: true },
  date:     { type: Date, required: true },
  category: { type: String, required: true, trim: true },
  items:    { type: [ItemSchema], required: true, validate: v => v.length > 0 },
  note:     { type: String, default: '', trim: true },
  createdAt: { type: Date, default: Date.now },
});

if (process.env.NODE_ENV !== 'production' && mongoose.models.Expense) {
  delete mongoose.models.Expense;
}

export default mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);
