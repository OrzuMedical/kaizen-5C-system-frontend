import {
  Button,
  Paper,
  Stack,
  Text,
  Title,
  PasswordInput,
  Select,
  rem,
  ActionIcon
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import {
  IconLock,
  IconBuilding,
  IconCheck,
  IconAlertCircle,
  IconArrowLeft,
} from "@tabler/icons-react";
import { useMemo, useState, useEffect } from "react";
import { AxiosError } from "axios";
import { useLoginByPassword, useCheckPassword } from "../../lib/hooks"; // Импортируем новый хук
import { useUserStore } from "@/entities/user";
import { setAccessToken } from "@/shared/lib/auth";
import { BRANCH_DEPARTMENTS, getAllDepartments } from "@/shared/constants/departments";

interface AuthFormValues {
  password: string;
  departmentName: string;
}

const STORAGE_KEYS = {
  PASSWORD: "test-runner-last-password",
  DEPARTMENT: "test-runner-last-department",
};

export const TestRunnerAuthForm = () => {
  const [step, setStep] = useState<1 | 2>(1);
  const [userBranch, setUserBranch] = useState<string | null>(null);

  const checkPasswordMutation = useCheckPassword();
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
      departmentName: (value) => 
        step === 2 && !value ? "Выберите отделение" : null,
    },
  });

  useEffect(() => {
    const savedPassword = localStorage.getItem(STORAGE_KEYS.PASSWORD);
    const savedDepartment = localStorage.getItem(STORAGE_KEYS.DEPARTMENT);

    if (savedPassword) {
      form.setFieldValue("password", savedPassword);
    }
    if (savedDepartment) {
      form.setFieldValue("departmentName", savedDepartment);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Динамически вычисляем доступные отделения на основе филиала
  const departmentData = useMemo(() => {
    let deps: string[] = [];
    
    // Если филиал определен и он есть в наших константах
    if (userBranch && BRANCH_DEPARTMENTS[userBranch]) {
      deps = BRANCH_DEPARTMENTS[userBranch];
    } else {
      // Иначе показываем все отделения из всех филиалов
      deps = getAllDepartments();
    }

    return deps.map((name) => ({
      label: name,
      value: name,
    }));
  }, [userBranch]);

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = form.validateField("password");
    if (validation.hasError) return;

    checkPasswordMutation.mutate(form.values.password, {
      onSuccess: (data) => {
        setUserBranch(data.branchName);
        setStep(2); // Переходим на второй шаг
      },
      onError: (error: any) => {
        const axiosError = error as AxiosError<{ message: string }>;
        const errorMessage = axiosError.response?.data?.message || "Неверный пароль";
        
        form.setFieldError("password", errorMessage);
        notifications.show({
          title: "Ошибка",
          message: errorMessage,
          color: "red",
          icon: <IconAlertCircle size={16} />,
        });
      },
    });
  };

  const handleStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = form.validate();
    if (validation.hasErrors) return;

    loginMutation.mutate(form.values, {
      onSuccess: (data) => {
        notifications.show({
          title: "Вход успешен",
          message: `Добро пожаловать!`,
          color: "green",
          icon: <IconCheck size={16} />,
        });

        localStorage.setItem(STORAGE_KEYS.PASSWORD, form.values.password);
        localStorage.setItem(STORAGE_KEYS.DEPARTMENT, form.values.departmentName);

        setAccessToken(data.accessToken);
        setIsAuth(true, false);
        setDepartmentName(form.values.departmentName);
      },
      onError: (error: any) => {
        const axiosError = error as AxiosError<{ message: string }>;
        const errorMessage = axiosError.response?.data?.message || "Ошибка входа";

        notifications.show({
          title: "Ошибка доступа",
          message: errorMessage,
          color: "red",
          icon: <IconAlertCircle size={16} />,
        });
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
        width: "100%",
        margin: "50px auto",
        backgroundColor: "var(--mantine-color-white)",
        border: "1px solid var(--mantine-color-gray-2)",
      }}
    >
      <form onSubmit={step === 1 ? handleStep1 : handleStep2}>
        <Stack gap="xl">
          <Stack gap="xs" align="center" style={{ position: "relative" }}>
            {step === 2 && (
              <ActionIcon
                variant="subtle"
                color="gray"
                onClick={() => setStep(1)}
                style={{ position: "absolute", left: 0, top: 0 }}
              >
                <IconArrowLeft size={20} />
              </ActionIcon>
            )}
            
            <Title order={2} ta="center" fw={700}>
              {step === 1 ? "Вход в систему" : "Выберите отделение"}
            </Title>
            <Text c="dimmed" size="sm" ta="center">
              {step === 1 ? "Введите пароль для доступа" : `Филиал: ${userBranch || "Не привязан"}`}
            </Text>
          </Stack>

          {step === 1 && (
            <PasswordInput
              label="Пароль"
              placeholder="Введите пароль"
              leftSection={<IconLock style={{ width: rem(18), height: rem(18) }} stroke={1.5} />}
              radius="md"
              size="md"
              autoComplete="current-password"
              {...form.getInputProps("password")}
            />
          )}

          {step === 2 && (
            <Select
              label="Отделение"
              placeholder="Например: Массаж"
              data={departmentData}
              leftSection={<IconBuilding style={{ width: rem(18), height: rem(18) }} stroke={1.5} />}
              radius="md"
              size="md"
              searchable
              {...form.getInputProps("departmentName")}
            />
          )}

          <Button
            fullWidth
            size="md"
            radius="md"
            type="submit"
            loading={checkPasswordMutation.isPending || loginMutation.isPending}
            disabled={checkPasswordMutation.isPending || loginMutation.isPending}
          >
            {step === 1 ? "Далее" : "Войти"}
          </Button>
        </Stack>
      </form>
    </Paper>
  );
};