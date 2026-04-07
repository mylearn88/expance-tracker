import mongoose from 'mongoose';

const SplitSchema = new mongoose.Schema(
  {
    category:   { type: String, required: true, trim: true },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    dailyLimit: { type: Number, required: true, min: 0 },   // auto-computed
  },
  { _id: false }
);

const PlanSchema = new mongoose.Schema({
  userId:         { type: String, required: true, index: true },
  title:          { type: String, required: true, trim: true },
  totalBudget:    { type: Number, required: true, min: 1 },
  duration:       { type: Number, required: true, min: 1 },      // days
  type:           { type: String, enum: ['Trip', 'Event', 'Purchase', 'Monthly'], required: true },
  city:           { type: String, default: '', trim: true },
  status:         { type: String, enum: ['draft', 'active', 'completed'], default: 'draft' },
  dailyAllowance: { type: Number, required: true },               // totalBudget / duration
  splits:         { type: [SplitSchema], required: true },
  startDate:      { type: Date, required: true },
  createdAt:      { type: Date, default: Date.now },
});

// Always re-compile in dev so schema changes take effect without restart
if (process.env.NODE_ENV !== 'production' && mongoose.models.Plan) {
  delete mongoose.models.Plan;
}

export default mongoose.models.Plan || mongoose.model('Plan', PlanSchema);
