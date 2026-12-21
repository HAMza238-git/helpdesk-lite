import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { ApiError, createTicket } from "../api";
import { PRIORITIES } from "../constants";
import { describeError } from "../errors";

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title must be at most 200 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  category: z
    .string()
    .trim()
    .min(2, "Category must be at least 2 characters")
    .max(100, "Category must be at most 100 characters"),
});

type FormValues = z.infer<typeof schema>;

const FIELDS = ["title", "description", "priority", "category"] as const;

function NewTicketPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "", priority: "medium", category: "" },
  });

  const mutation = useMutation({
    mutationFn: createTicket,
    onSuccess: (ticket) => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success(`Ticket #${ticket.id} created`);
      navigate(`/tickets/${ticket.id}`);
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        for (const field of FIELDS) {
          const message = error.fieldErrors[field];
          if (message) setError(field, { message });
        }
      }
    },
  });

  const hasFieldError =
    mutation.error instanceof ApiError &&
    Object.keys(mutation.error.fieldErrors).length > 0;

  return (
    <div className="p-6">
      <Link to="/tickets" className="text-blue-900 underline">
        Back to tickets
      </Link>

      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="mt-4 max-w-xl bg-white border border-gray-300 rounded-lg p-6 flex flex-col gap-2"
      >
        <h1 className="text-2xl font-bold text-blue-900">Create ticket</h1>

        <label htmlFor="title">Title</label>
        <input id="title" {...register("title")} className="border border-gray-300 rounded p-2" />
        {errors.title && <p role="alert" className="text-red-700">{errors.title.message}</p>}

        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          rows={4}
          {...register("description")}
          className="border border-gray-300 rounded p-2"
        />
        {errors.description && (
          <p role="alert" className="text-red-700">{errors.description.message}</p>
        )}

        <label htmlFor="priority">Priority</label>
        <select
          id="priority"
          {...register("priority")}
          className="border border-gray-300 rounded p-2 bg-white"
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        {errors.priority && <p role="alert" className="text-red-700">{errors.priority.message}</p>}

        <label htmlFor="category">Category</label>
        <input
          id="category"
          placeholder="For example: Network"
          {...register("category")}
          className="border border-gray-300 rounded p-2"
        />
        {errors.category && <p role="alert" className="text-red-700">{errors.category.message}</p>}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="bg-blue-900 text-white rounded p-2 mt-2 disabled:opacity-40"
        >
          {mutation.isPending ? "Creating..." : "Create ticket"}
        </button>

        {mutation.isError && !hasFieldError && (
          <p role="alert" className="text-red-700">{describeError(mutation.error)}</p>
        )}
      </form>
    </div>
  );
}

export default NewTicketPage;