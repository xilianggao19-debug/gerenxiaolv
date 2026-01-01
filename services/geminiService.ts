
import { GoogleGenAI } from "@google/genai";
import { DayData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const generateSmartSummary = async (data: DayData): Promise<string> => {
  try {
    const workItems = data.workTasks.map(t => `${t.completed ? '[Done]' : '[Pending]'} ${t.text}`).join(', ');
    const meetingItems = data.meetings.map(t => `${t.completed ? '[Attended]' : '[Scheduled]'} ${t.text}`).join(', ');

    const prompt = `
      Please act as a professional personal assistant. 
      Based on the following daily records, generate a concise and professional work summary:
      
      - Work Tasks: ${workItems}
      - Meetings: ${meetingItems}
      - Meeting Records: ${data.meetingRecords}
      
      Requirements: 
      1. Group by priority and status.
      2. Suggest 2-3 focus areas for tomorrow.
      3. Use clear bullet points.
      4. Language: Chinese (Simplified).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "目前无法生成总结。";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "连接 Gemini AI 失败。";
  }
};
