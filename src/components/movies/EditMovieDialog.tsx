import ErrorMessage from '../authentication/ErrorMessage';
import DialogFooter, { DialogPrimaryButton } from '../common/DialogFooter';
import { useState } from 'react';
import { Button, CircularProgress, DialogContent, Typography, Stack } from '@mui/material';
import MovieForm from './MovieForm';
import BaseDialog from '../common/BaseDialog';
import { useCustomSnackbar } from '../../hooks/useCustomSnackbar';
import { movieSchema, getMovieDefaults, Movie, toMovieFormValues } from '../../models/movie';
import { useUpdateMovie, useUpdateMovieFormData } from '../../data/movies/useUpdateMovie';
import PosterDialog from './PosterDialog';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

type EditMovieDialogProps = {
  visible: boolean;
  closeDialog: () => void;
  movieId: string;
};

export default function EditMovieDialog({ visible, closeDialog, movieId }: EditMovieDialogProps) {
  const { showSuccessSnackbar } = useCustomSnackbar();
  const [showPosters, setShowPosters] = useState(false);
  const loadMovie = useUpdateMovieFormData(visible, movieId);
  const formMethods = useForm({
    defaultValues: getMovieDefaults(),
    values: loadMovie.data && toMovieFormValues(loadMovie.data),
    resolver: zodResolver(movieSchema),
  });
  const { handleSubmit, setValue, reset: resetForm } = formMethods;
  const title = useWatch({ control: formMethods.control, name: 'title' });
  const updateMovie = useUpdateMovie(movieId);

  const onSubmit = (formData: Movie) => {
    updateMovie.reset();
    updateMovie.mutate(formData, {
      onSuccess: () => {
        showSuccessSnackbar('Movie updated');
        closeDialog();
        resetForm();
      },
    });
  };

  const onSelectPoster = (posterUrl: string) => {
    setValue('image_url', posterUrl);
    setShowPosters(false);
  };

  const onCancel = () => {
    updateMovie.reset();
    closeDialog();
    resetForm();
    setShowPosters(false);
  };

  return (
    <BaseDialog title="Edit movie" open={visible} onClose={onCancel}>
      <FormProvider {...formMethods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ paddingTop: 0 }}>
            {updateMovie.isError ? (
              <ErrorMessage message="Failed to save movie. Check your connection and try submitting again." />
            ) : null}
            <MovieForm onShowPosters={() => setShowPosters(true)} />

            {loadMovie.isLoading ? (
              <Stack
                direction="row"
                sx={{ flexWrap: 'wrap', width: '100%', justifyContent: 'center' }}
              >
                <CircularProgress />
              </Stack>
            ) : null}

            {loadMovie.isLoadingError ? (
              <Typography component="p">Failed to load form data.</Typography>
            ) : null}

            <PosterDialog
              visible={showPosters}
              closeDialog={() => setShowPosters((prev) => !prev)}
              query={title ?? ''}
              onSelect={onSelectPoster}
            />
          </DialogContent>

          <DialogFooter>
            <Button color="inherit" onClick={onCancel}>
              Cancel
            </Button>
            <DialogPrimaryButton
              loading={updateMovie.isPending}
              type="submit"
              disabled={loadMovie.isLoading || loadMovie.isLoadingError || updateMovie.isPending}
            >
              Submit changes
            </DialogPrimaryButton>
          </DialogFooter>
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
