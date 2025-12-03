import { Button, TextInput, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useCreateBranch } from "../hooks/use-branches";

export const CreateBranchForm = ({ onClose }: { onClose: () => void }) => {
  const createBranch = useCreateBranch();

  const form = useForm({
    initialValues: {
      name: "",
      address: "",
    },
  });

  const handleSubmit = (values: any) => {
    createBranch.mutate(values, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        <TextInput
          label="Название филиала"
          required
          {...form.getInputProps("name")}
        />

        <TextInput label="Адрес" {...form.getInputProps("address")} />

        <Button type="submit" loading={createBranch.isPending}>
          Создать
        </Button>
      </Stack>
    </form>
  );
};
