import { 
  ActionIcon, 
  Flex, 
  Group, 
  Paper, 
  Radio, 
  Select, 
  Stack, 
  Textarea, 
  TextInput, 
  Checkbox,
  Text,
  rem,
  Button,
} from "@mantine/core";
import { useQuestionStore, type Question, type Answer } from "../model/store";
import { IconGripVertical, IconTrash, IconMinus, IconPlus } from "@tabler/icons-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Предполагаем, что этот компонент используется внутри SortableContext
export const QuestionCard = ({
  question,
  groupId,
}: {
  question: Question;
  groupId: string;
}) => {
  // Хук DND для перетаскивания (без изменений)
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 1,
    boxShadow: isDragging ? '0 4px 12px rgba(0, 0, 0, 0.15)' : '0 1px 3px rgba(0,0,0,0.1)',
  };

  // ⭐️ ИСПРАВЛЕНИЕ: Извлекаем действия, которые не меняются, без создания нового объекта.
  const { 
    updateQuestionText, deleteQuestion, updateQuestionType, updateQuestionPoints,
    addAnswer, deleteAnswer, updateAnswerText, updateAnswerCorrectness 
  } = useQuestionStore((s) => s); 
  
  // ⭐️ АЛЬТЕРНАТИВА (если нужна только часть действий):
  /*
  const updateQuestionText = useQuestionStore(s => s.updateQuestionText);
  const deleteQuestion = useQuestionStore(s => s.deleteQuestion);
  // ... и так далее для каждого действия
  */
  
  const isSingleChoice = question.type === 'single';
  const canDeleteAnswer = question.answers.length > 1;

  return (
    <Paper 
      withBorder 
      shadow="sm" 
      p="md" 
      radius="md" 
      ref={setNodeRef} 
      style={style}
    >
      <Flex gap="md" align="flex-start">
        {/* 1. Ручка DND */}
        <ActionIcon
          variant="transparent"
          c="gray"
          mt="lg"
          style={{ cursor: "grab" }}
          {...listeners}
          {...attributes}
        >
          <IconGripVertical size={20} />
        </ActionIcon>

        <Stack style={{ flex: 1 }}>
          {/* 2. Текст Вопроса */}
          <Textarea
            label="Текст Вопроса"
            placeholder="Введите текст вопроса..."
            value={question.text}
            onChange={(e) =>
              updateQuestionText(groupId, question.id, e.currentTarget.value) // Используем извлеченное действие
            }
            autosize
            minRows={2}
          />
          
          {/* 3. Тип Ответа и Баллы */}
          <Group grow mt="md" align="flex-end">
            <Select
              label="Тип Ответа"
              value={question.type}
              data={[
                { value: "single", label: "Один правильный ответ" },
                { value: "multiple", label: "Несколько правильных ответов" },
              ]}
              onChange={(value) =>
                updateQuestionType(groupId, question.id, value as 'single' | 'multiple') // Используем извлеченное действие
              }
            />
            
            <TextInput
              label="Баллы"
              placeholder="1"
              type="number"
              min={1}
              value={question.points}
              onChange={(e) => {
                const newPoints = parseInt(e.currentTarget.value) || 1;
                updateQuestionPoints(groupId, question.id, newPoints); // Используем извлеченное действие
              }}
            />
          </Group>

          {/* 4. Секция Вариантов Ответов */}
          <Stack gap="xs" mt="lg">
            <Text fw={500} size="sm">
              Варианты Ответов 
              <Text span c="dimmed" fz="xs" ml={4}>
                ({isSingleChoice ? "Выберите один" : "Выберите несколько"})
              </Text>
            </Text>
            
            {question.answers.map((answer: Answer, index: number) => (
              <Group key={answer.id} wrap="nowrap" align="flex-start" c={answer.isCorrect ? 'green.8' : 'initial'}>
                
                {/* Checkbox / Radio для выбора правильности */}
                {isSingleChoice ? (
                    <Radio
                        checked={answer.isCorrect}
                        onChange={(e) => updateAnswerCorrectness( // Используем извлеченное действие
                            groupId, 
                            question.id, 
                            answer.id, 
                            e.currentTarget.checked, 
                            true
                        )}
                        mt={rem(8)}
                    />
                ) : (
                    <Checkbox
                        checked={answer.isCorrect}
                        onChange={(e) => updateAnswerCorrectness( // Используем извлеченное действие
                            groupId, 
                            question.id, 
                            answer.id, 
                            e.currentTarget.checked, 
                            false
                        )}
                        mt={rem(8)}
                    />
                )}
                
                {/* Поле для текста ответа */}
                <TextInput
                  placeholder={`Ответ ${index + 1}`}
                  value={answer.text}
                  onChange={(e) => 
                    updateAnswerText(groupId, question.id, answer.id, e.currentTarget.value) // Используем извлеченное действие
                  }
                  style={{ flexGrow: 1 }}
                />
                
                {/* Кнопка удаления ответа */}
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  onClick={() => deleteAnswer(groupId, question.id, answer.id)} // Используем извлеченное действие
                  mt={rem(8)}
                  disabled={!canDeleteAnswer}
                >
                  <IconMinus size={16} />
                </ActionIcon>
              </Group>
            ))}
            
            {/* Кнопка добавления ответа */}
            <Group justify="flex-end">
                <Button
                    leftSection={<IconPlus size={16} />}                    
                    size="xs"
                    bg="#2563EB"
                    onClick={() => addAnswer(groupId, question.id)} // Используем извлеченное действие
                >
                    Добавить ответ
                </Button>
            </Group>

          </Stack>
        </Stack>

        {/* Кнопка удаления вопроса */}
        <ActionIcon
          variant="light"
          color="red"
          onClick={() => deleteQuestion(groupId, question.id)} // Используем извлеченное действие
          mt={rem(8)}
        >
          <IconTrash size={16} />
        </ActionIcon>
      </Flex>
    </Paper>
  );
};