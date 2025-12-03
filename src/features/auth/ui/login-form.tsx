import { useUserStore } from "@/entities/user";
import { APP_PATHS } from "@/shared/constants/app-paths";
import { useLogin } from "../lib/hooks"; // Хук useMutation для входа
import { AxiosError } from "axios"; // Для типизации ошибок Axios

import {
  Button,
  Input,
  PasswordInput,
  Checkbox,
  Stack,
  Group,
  Text,
  Tooltip,
  Alert,
} from "@mantine/core";
import { useForm, Form } from "@mantine/form";
import { IconMail, IconLock, IconAlertCircle } from "@tabler/icons-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { LoginValues } from "../api/api.auth";

export const LoginForm = () => {
  const navigate = useNavigate();

  const isAuth = useUserStore((state) => state.isAuth);

  const { mutate, isPending: isLoading, error, isError } = useLogin();

  const form = useForm<LoginValues>({
    initialValues: {
      login: "",
      password: "",
      rememberMe: false,
    },
    validate: {
      login: (value) => (value ? null : "Введите логин"),
      password: (value) => (value ? null : "Введите пароль"),
    },
  });

  useEffect(() => {
    if (isAuth) {
      navigate(APP_PATHS.HOME);
    }
  }, [isAuth, navigate]);

  const handleSubmit = (values: LoginValues) => {
    mutate(values);
  };

  const errorMessage = isError
    ? (error as AxiosError<{ message: string }>).response?.status === 401
      ? "Неверный логин или пароль."
      : (error as AxiosError<{ message: string }>).response?.data?.message ||
        "Произошла ошибка сети или сервера."
    : null;

  return (
    <Form form={form} onSubmit={() => form.onSubmit(handleSubmit)()}>
      <Stack gap="lg">
        {errorMessage && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            title="Ошибка входа"
            color="red"
          >
            {errorMessage}
          </Alert>
        )}

        <Input
          radius="md"
          placeholder="your.email@company.com"
          rightSection={<IconMail size={16} />}
          {...form.getInputProps("login")}
        />

        <PasswordInput
          radius="md"
          placeholder="ваш пароль"
          leftSection={<IconLock size={16} />}
          {...form.getInputProps("password")}
        />

        <Group justify="space-between" mt="sm">
          <Checkbox
            label="Запомнить меня"
            {...form.getInputProps("rememberMe", { type: "checkbox" })}
          />
          <Tooltip
            label="обращайтесь к администратору"
            withArrow
            position="top-end"
          >
            <Text
              size="sm"
              c="dimmed"
              style={{
                cursor: "help",
                borderBottom: "1px dashed var(--mantine-color-dimmed)",
              }}
            >
              Забыли пароль?
            </Text>
          </Tooltip>
        </Group>

        <Button
          type="submit"
          bg="#EF4444"
          fullWidth
          mt="xl"
          radius="md"
          loading={isLoading}
        >
          Войти
        </Button>
      </Stack>
    </Form>
  );
};
