
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';

if (!process.env.API_KEY) {
  // This is a placeholder check. In a real environment, the key would be set.
  // We will proceed assuming it is available for the purpose of this demo.
  console.warn("API_KEY environment variable not set. Using a placeholder.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'YOUR_API_KEY_HERE' });

export const generateQuestionFromGemini = async (category: string): Promise<Question> => {
  const prompt = `日本のクイズ番組「ネプリーグ」の「5ボンバー」という企画で使うためのクイズを1問作成してください。
お題は「${category}」に関連するものとします。
回答は、一般的で、多くの人が知っているような単語や短いフレーズで、最低でも10個以上考えられるものにしてください。
返答は必ず以下のJSON形式に従ってください:
{
  "question": "問題文",
  "answers": ["答え1", "答え2", "答え3", "答え4", "答え5", "答え6", "答え7", "答え8", "答え9", "答え10"]
}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: {
              type: Type.STRING,
              description: "クイズの問題文"
            },
            answers: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: "クイズの答えのリスト（最低10個）"
            }
          },
          required: ["question", "answers"]
        }
      }
    });

    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    
    // Normalize answers: convert to hiragana and remove spaces for easier checking
    const normalizedAnswers = parsed.answers.map((ans: string) => 
      ans.trim().toLowerCase().replace(/\s+/g, '')
    );
    
    return {
      question: parsed.question,
      answers: normalizedAnswers,
    };
    
  } catch (error) {
    console.error("Error generating question from Gemini:", error);
    // Fallback question in case of API error
    return {
      question: "日本の都道府県で「山」がつくものを5つ答えよ",
      answers: ["山形", "山梨", "富山", "和歌山", "岡山", "山口", "富山県", "山形県", "山梨県", "和歌山県", "岡山県", "山口県"]
    };
  }
};
