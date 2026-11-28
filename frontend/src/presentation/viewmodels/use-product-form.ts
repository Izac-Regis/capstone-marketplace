"use client";

import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { container } from "@/infrastructure/container";
import {
  createProductSchema,
  type CreateProductFormValues,
} from "@/presentation/validation/product";
import { getErrorMessage } from "@/presentation/lib/error-message";
import {
  ImageUploadFailedError,
  submitProduct,
} from "./product-submission";

interface UploadRetry {
  productId: string;
  files: File[];
}

const emptyFormValues: CreateProductFormValues = {
  name: "",
  category: "",
  price: 0,
  stock: 0,
  description: "",
  images: [],
};

export function useProductForm() {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdProductId, setCreatedProductId] = useState<string | null>(null);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadRetry, setUploadRetry] = useState<UploadRetry | null>(null);

  const form = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: emptyFormValues,
    mode: "onBlur",
  });

  const invalidateProductLists = () => {
    void queryClient.invalidateQueries({ queryKey: ["products"] });
    void queryClient.invalidateQueries({ queryKey: ["seller-products"] });
  };

  const mutation = useMutation({
    mutationFn: (values: CreateProductFormValues) =>
      submitProduct(values, {
        createProduct: (input) => container.products.create(input),
        uploadImages: (productId, files) => container.products.uploadImages(productId, files),
      }),
    onSuccess: (result) => {
      setErrorMessage(null);
      setUploadRetry(null);
      setUploadedImages(result.images);
      setCreatedProductId(result.productId);
      invalidateProductLists();
    },
    onError: (error) => {
      if (error instanceof ImageUploadFailedError) {
        setUploadRetry({ productId: error.productId, files: error.files });
      }
      setErrorMessage(getErrorMessage(error));
    },
  });

  const retryMutation = useMutation({
    mutationFn: (retry: UploadRetry) =>
      container.products.uploadImages(retry.productId, retry.files),
    onSuccess: (result, retry) => {
      setUploadRetry(null);
      setErrorMessage(null);
      setUploadedImages(result.images);
      setCreatedProductId(retry.productId);
      invalidateProductLists();
    },
    onError: (error) => {
      setErrorMessage(`Não foi possível enviar as imagens. ${getErrorMessage(error)}`);
    },
  });

  const onSubmit: SubmitHandler<CreateProductFormValues> = async (values) => {
    setErrorMessage(null);
    setUploadRetry(null);
    try {
      await mutation.mutateAsync(values);
    } catch {
      // Erro exibido no alerta da tela (inclusive falha parcial de upload).
    }
  };

  const submitProductForm = form.handleSubmit(onSubmit);

  const retryUpload = () => {
    if (!uploadRetry) return;
    setErrorMessage(null);
    retryMutation.mutate(uploadRetry);
  };

  const resetForm = () => {
    form.reset({ ...emptyFormValues, images: [] });
    setCreatedProductId(null);
    setUploadedImages([]);
    setUploadRetry(null);
    setErrorMessage(null);
    mutation.reset();
    retryMutation.reset();
  };

  return {
    form,
    submitProduct: submitProductForm,
    isSubmitting: mutation.isPending,
    isSuccess: mutation.isSuccess || Boolean(uploadRetry === null && createdProductId),
    createdProductId,
    uploadedImageCount: uploadedImages.length,
    errorMessage,
    uploadRetry,
    retryUpload,
    isRetrying: retryMutation.isPending,
    resetForm,
  };
}
