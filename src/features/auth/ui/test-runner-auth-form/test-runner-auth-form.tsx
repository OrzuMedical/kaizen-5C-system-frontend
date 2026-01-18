import {
  Button,
  Paper,
  Stack,
  Text,
  Title,
  PasswordInput,
  Select,
  rem,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import {
  IconLock,
  IconBuilding,
  IconCheck,
  IconAlertCircle,
} from "@tabler/icons-react";
import { useMemo, useEffect } from "react"; // Добавили useEffect
import { AxiosError } from "axios";
import { useLoginByPassword } from "../../lib/hooks";
import { useUserStore } from "@/entities/user";
import { setAccessToken } from "@/shared/lib/auth";
import { DEPARTMENTS_OPTIONS } from "@/shared/constants/departments";

interface AuthFormValues {
  password: string;
  departmentName: string;
}

// Ключи для localStorage
const STORAGE_KEYS = {
  PASSWORD: "test-runner-last-password",
  DEPARTMENT: "test-runner-last-department",
};

export const TestRunnerAuthForm = () => {
  const loginMutation = useLoginByPassword();
  const setDepartmentName = useUserStore((state) => state.setDepartmentName);
  const setIsAuth = useUserStore((state) => state.setIsAuth);

  const form = useForm<AuthFormValues>({
    initialValues: {
      password: "",
      departmentName: "",
    },
    validate: {
      password: (value) => (value.length >= 1 ? null : "Пароль обязателен"),
      departmentName: (value) => (value ? null : "Выберите отделение"),
    },
  });

  // 1. Загружаем данные при монтировании компонента
  useEffect(() => {
    const savedPassword = localStorage.getItem(STORAGE_KEYS.PASSWORD);
    const savedDepartment = localStorage.getItem(STORAGE_KEYS.DEPARTMENT);

    if (savedPassword) {
      form.setFieldValue("password", savedPassword);
    }
    // Я также добавил сохранение департамента, так как это логично для UX
    if (savedDepartment) {
      form.setFieldValue("departmentName", savedDepartment);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const departmentData = useMemo(() => {
    const departmentNames = Object.values(DEPARTMENTS_OPTIONS);

    return departmentNames.map((name) => ({
      label: name,
      value: name,
    }));
  }, []);

  const handleSubmit = (values: AuthFormValues) => {
    loginMutation.mutate(values, {
      onSuccess: (data) => {
        notifications.show({
          title: "Вход успешен",
          message: `Добро пожаловать!`,
          color: "green",
          icon: <IconCheck size={16} />,
        });

        // 2. Сохраняем пароль (и департамент) только при УСПЕШНОМ входе
        localStorage.setItem(STORAGE_KEYS.PASSWORD, values.password);
        localStorage.setItem(STORAGE_KEYS.DEPARTMENT, values.departmentName);

        setAccessToken(data.accessToken);
        setIsAuth(true, false);
        setDepartmentName(values.departmentName);
      },
      onError: (error: any) => {
        const axiosError = error as AxiosError<{ message: string }>;
        const errorMessage =
          axiosError.response?.data?.message ||
          "Неверный пароль или отделение.";

        notifications.show({
          title: "Ошибка доступа",
          message: errorMessage,
          color: "red",
          icon: <IconAlertCircle size={16} />,
        });
        
        // При ошибке мы НЕ очищаем localStorage, но очищаем поле ввода
        // чтобы пользователь попробовал снова
        form.setFieldValue("password", "");
        form.setFieldError("password", "Неверные данные");
      },
    });
  };

  return (
    <Paper
      shadow="md"
      radius="md"
      p="md"
      withBorder
      style={{
        maxWidth: rem(420),
        margin: "50px auto",
        backgroundColor: "var(--mantine-color-white)",
        border: "1px solid var(--mantine-color-gray-2)",
      }}
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="xl">
          <Stack gap="xs" align="center">
            <Title order={2} ta="center" fw={700}>
              Вход в систему
            </Title>
            <Text c="dimmed" size="sm" ta="center">
              Введите данные для доступа
            </Text>
          </Stack>

          <PasswordInput
            label="Пароль"
            placeholder="Введите пароль"
            leftSection={
              <IconLock
                style={{ width: rem(18), height: rem(18) }}
                stroke={1.5}
              />
            }
            radius="md"
            size="md"
            // Добавляем атрибут, чтобы браузер не пытался перекрыть наше значение
            autoComplete="current-password" 
            {...form.getInputProps("password")}
          />

          <Select
            label="Выберите Отделение"
            placeholder="Например: IT Отдел"
            data={departmentData}
            leftSection={
              <IconBuilding
                style={{ width: rem(18), height: rem(18) }}
                stroke={1.5}
              />
            }
            radius="md"
            size="md"
            searchable
            {...form.getInputProps("departmentName")}
          />

          <Button
            fullWidth
            size="md"
            radius="md"
            type="submit"
            loading={loginMutation.isPending}
            disabled={loginMutation.isPending}
          >
            Продолжить
          </Button>
        </Stack>
      </form>
    </Paper>
  );
};