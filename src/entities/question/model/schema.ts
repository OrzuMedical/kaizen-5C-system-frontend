// shared/lib/validation/test.schema.ts

import { z, type ZodError } from 'zod';

const AnswerSchema = z.object({
  id: z.string(),
  text: z.string().min(1, { message: "Текст ответа не может быть пустым." }),
  isCorrect: z.boolean(),
});

const QuestionSchema = z.object({
  id: z.string(),
  text: z.string().min(1, { message: "Текст вопроса не может быть пустым." }),
  type: z.enum(['single', 'multiple']),
  points: z.number().min(1, { message: "Баллы должны быть больше 0." }),
  answers: z.array(AnswerSchema).min(1, { message: "Должен быть хотя бы один ответ." }),
}).refine(
  (data) => data.answers.some((answer) => answer.isCorrect),
  { message: "Должен быть выбран хотя бы один правильный ответ.", path: ["answers"] }
);

const QuestionGroupSchema = z.object({
  id: z.string(),
  name: z.string().min(1, { message: "Название группы не может быть пустым." }),
  questions: z.array(QuestionSchema).min(1, { message: "Группа должна содержать хотя бы один вопрос." }),
});

export const TestStructureSchema = z.object({
  title: z.string().min(3, { message: "Название теста должно быть не менее 3 символов." }),
  departmentNames: z
    .array(z.string())
    .min(1, { message: "Выберите хотя бы одно отделение." }),
  groups: z.array(QuestionGroupSchema).min(1, { message: "Тест должен содержать хотя бы одну группу вопросов." }),
});

export const getFirstValidationError = (errors: ZodError) => {
  const issues = errors.issues;
  if (issues.length === 0) return null;

  const firstIssue = issues[0];
  const path = firstIssue.path.join("."); // Используем точку для удобства обработки
  const message = firstIssue.message;
  
  // ⭐️ Улучшенное форматирование пути:
  const formattedPath = path
    // 1. Заменяем числовые индексы на общие названия элементов
    .replace(/groups\.\d+/g, 'Группа')
    .replace(/questions\.\d+/g, 'Вопрос')
    .replace(/answers\.\d+/g, 'Ответ')
    
    // 2. Заменяем ключи на читаемые названия
    .replace('title', 'Название Теста')
    .replace('departmentNames', 'Отделения')
    .replace('name', 'Название')
    .replace('text', 'Текст')
    .replace('points', 'Баллы')
    .replace('isCorrect', 'Правильный ответ')
    
    // 3. Заменяем точки на разделитель " -> "
    .replace(/\./g, ' -> ');

  return `Ошибка в поле: ${formattedPath}. Сообщение: ${message}`;
};
