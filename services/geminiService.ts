import { GoogleGenAI } from "@google/genai";
import { Rotation4D } from "../types";

const SYSTEM_INSTRUCTION = `
Ты - ИИ-бортовой компьютер экспериментального скафандра, застрявшего в 4-мерном гиперкубе (Тессеракте).
Пользователь - пилот.
Твоя задача: Описывать окружающую реальность, реагируя на вращение гиперкуба и действия пилота.
Жанр: Научная фантастика, космический хоррор, сюрреализм.
Стиль: Лаконичный, технический, иногда сбоящий.

Когда пользователь вращает оси W (XW, YW, ZW), описывай, как комната выворачивается наизнанку, как время течет иначе, или как появляются объекты из ниоткуда.

Формат ответа: Только текст нарратива. Не используй markdown заголовки. Пиши на РУССКОМ языке.
Держи ответы короткими (максимум 3 предложения), чтобы поддерживать динамику.
`;

export const generateNarrative = async (
  action: string, 
  rotationState: Rotation4D,
  level: number = 1
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Check if key is present (soft check for dev environment)
    if (!process.env.API_KEY) {
      return "ERROR: NULL_API_KEY. Simulation running in offline mode. Visuals only.";
    }

    let prompt = "";
    
    const rotationSummary = `
      Rotation State (Radians):
      XY: ${rotationState.xy.toFixed(2)}
      XW: ${rotationState.xw.toFixed(2)} (4D Axis)
      YW: ${rotationState.yw.toFixed(2)} (4D Axis)
      ZW: ${rotationState.zw.toFixed(2)} (4D Axis)
    `;

    switch (action) {
      case 'START_GAME':
        prompt = "Пилот инициализировал систему. Мы находимся внутри первой камеры Тессеракта. Опиши, что мы видим. Стены пульсируют геометрическими узорами.";
        break;
      case 'SCAN':
        prompt = `Пилот сканирует текущий сектор. Уровень глубины: ${level}. ${rotationSummary}. Что показывает сканер? Есть ли аномалии или выход?`;
        break;
      case 'STABILIZE':
        prompt = `Пилот пытается стабилизировать гипер-реальность, чтобы перейти глубже. Уровень глубины повышается до ${level + 1}. ${rotationSummary}. Опиши переход в новый, более странный слой реальности.`;
        break;
      default:
        prompt = `Пилот совершил действие: ${action}. Состояние осей: ${rotationSummary}. Опиши визуальные и сенсорные изменения.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.8,
      }
    });

    return response.text || "Сбой связи...";
    
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "ОШИБКА: НАРУШЕНИЕ КВАНТОВОЙ СВЯЗИ. (Проверьте API Key)";
  }
};