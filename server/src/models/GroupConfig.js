import mongoose from "mongoose";

const groupConfigSchema = new mongoose.Schema(
  {
    groupId: { type: String, required: true, unique: true },
    groupName: String,
    groupType: String,
    appOverrides: [String],
    active: { type: Boolean, default: true },
    supervisorGroupId: String,
  },
  {
    versionKey: false,
    timestamps: true,
  },
);

export const GroupConfig =
  mongoose.models.GroupConfig || mongoose.model("GroupConfig", groupConfigSchema);
