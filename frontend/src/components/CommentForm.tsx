import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { addComment, ApiError } from "../api";
import { useAuth } from "../auth/useAuth";
import { describeError } from "../errors";

const schema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Write a comment first")
    .max(5000, "Comment must be at most 5000 characters"),
  is_internal: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

function CommentForm({ ticketId }: { ticketId: number }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canWriteInternal = user?.role === "agent" || user?.role === "admin";

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { body: "", is_internal: false },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => addComment(ticketId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket", ticketId] });
      toast.success("Comment added");
      reset();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fieldErrors.body) {
        setError("body", { message: error.fieldErrors.body });
      }
    },
  });

  const hasFieldError =
    mutation.error instanceof ApiError &&
    Object.keys(mutation.error.fieldErrors).length > 0;

  return (
    <form
      onSubmit={handleSubmit((values) =>
        mutation.mutate({ ...values, is_internal: canWriteInternal && values.is_internal })
      )}
      className="mt-4 flex flex-col gap-2"
    >
      <label htmlFor="comment-body" className="font-bold">
        Add a comment
      </label>
      <textarea
        id="comment-body"
        rows={3}
        {...register("body")}
        className="border border-gray-300 rounded p-2"
      />
      {errors.body && <p role="alert" className="text-red-700">{errors.body.message}</p>}

      {canWriteInternal && (
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("is_internal")} />
          Internal note
        </label>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="self-start bg-blue-900 text-white rounded px-3 py-2 disabled:opacity-40"
      >
        {mutation.isPending ? "Sending..." : "Add comment"}
      </button>

      {mutation.isError && !hasFieldError && (
        <p role="alert" className="text-red-700">
          {describeError(mutation.error, {
            403: "You don't have permission to comment on this ticket.",
            404: "This ticket no longer exists.",
          })}
        </p>
      )}
    </form>
  );
}

export default CommentForm;