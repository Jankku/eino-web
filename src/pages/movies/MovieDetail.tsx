import Head from '../../components/common/Head';
import { useIsMobile } from '../../hooks/useIsMobile';
import { Box, Button, capitalize, Stack } from '@mui/material';
import CreateIcon from '@mui/icons-material/Create';
import { DateTime, Duration } from 'luxon';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import EditMovieDialog from '../../components/movies/EditMovieDialog';
import DetailItem from '../../components/common/DetailItem';
import { useCustomSnackbar } from '../../hooks/useCustomSnackbar';
import { useMovieDetail } from '../../data/movies/useMovieDetail';
import { useDeleteMovie } from '../../data/movies/useDeleteMovie';
import DeleteButton from '../../components/common/DeleteButton';
import BaseDetailLayout from '../../components/layout/BaseDetailLayout';
import { useToggle } from '@uidotdev/usehooks';
import { useUpdateMovie } from '../../data/movies/useUpdateMovie';
import { movieSchema } from '../../models/movie';
import DoneIcon from '@mui/icons-material/Done';
import CompleteDialog from '../../components/common/CompleteDialog';
import ScoreChip from '../../components/common/ScoreChip';
import StatusChip from '../../components/common/StatusChip';

export default function MovieDetail() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const movieId = useParams().movieId!;
  const { showSuccessSnackbar, showErrorSnackbar } = useCustomSnackbar();
  const [editDialogOpen, toggleEditDialog] = useToggle(false);
  const [completeDialogOpen, toggleCompleteDialog] = useToggle(false);
  const { data } = useMovieDetail(movieId);
  const updateMovie = useUpdateMovie(movieId);
  const deleteMovie = useDeleteMovie();

  const isCompleted = data.status === 'completed';

  const start = data.start_date ? DateTime.fromISO(data.start_date) : null;
  const end = data.end_date ? DateTime.fromISO(data.end_date) : null;

  const endDateRelativeToNow = end?.toRelative();

  const formattedStatus = capitalize(data.status);

  const statusText =
    (isCompleted || data.status === 'dropped') && end
      ? `${formattedStatus} ${endDateRelativeToNow}`
      : data.status === 'on-hold' && end
        ? `${formattedStatus} for ${endDateRelativeToNow?.replace('ago', '')}`
        : formattedStatus;

  const sameDay = start && end ? start.hasSame(end, 'day') : false;
  const statusTooltipText =
    isCompleted && start && end
      ? `Watched: ${
          sameDay ? start.toLocaleString() : `${start.toLocaleString()}–${end.toLocaleString()}`
        }`
      : '';

  const overOneHour = data.duration >= 60;
  const overTwoHours = data.duration >= 120;
  const noMinutes = data.duration % 60 === 0;
  const hourPart = overOneHour ? `h '${overTwoHours ? 'hours' : 'hour'}'` : undefined;
  const minutePart = noMinutes ? undefined : `m 'minutes'`;
  const duration = Duration.fromObject({ minutes: data.duration }).toFormat(
    [hourPart, minutePart].filter(Boolean).join(', '),
  );

  const copyToClipboard = async () => {
    const contents = data.director ? `${data.director} - ${data.title}` : data.title;
    try {
      await navigator.clipboard.writeText(contents);
      showSuccessSnackbar('Title and director copied to clipboard');
    } catch {
      showErrorSnackbar('Failed to copy');
    }
  };

  const onComplete = (score: number) => {
    const completedAt = DateTime.now().toISO();
    updateMovie.mutate(
      movieSchema.parse({
        ...data,
        score,
        status: 'completed',
        start_date: completedAt,
        end_date: completedAt,
      }),
      {
        onSuccess: () => {
          showSuccessSnackbar('Movie marked as completed');
        },
        onError: () => {
          showErrorSnackbar('Failed to mark movie as completed');
        },
      },
    );
  };

  const onDelete = () => {
    deleteMovie.mutate(movieId, {
      onSuccess: () => {
        showSuccessSnackbar('Movie deleted');
        navigate({ pathname: '/movies', search: searchParams.toString() });
      },
      onError: () => {
        showErrorSnackbar('Failed to delete movie');
      },
    });
  };

  return (
    <>
      <Head pageTitle={`${data.title.trim() || 'Untitled movie'} | Movies`} />
      <BaseDetailLayout
        imageUrl={data.image_url}
        copyText="Copy title and director"
        onCopy={copyToClipboard}
        details={
          <>
            <Stack direction="row" sx={{ mb: 0.5 }}>
              <ScoreChip score={data.score} />
              <StatusChip
                status={data.status}
                chipText={statusText}
                tooltipText={statusTooltipText}
              />
            </Stack>
            <Stack sx={{ mb: 2 }}>
              <Box
                component={isMobile ? 'h1' : 'h2'}
                data-detail-heading
                tabIndex={-1}
                sx={{ m: 0, fontWeight: 600, fontSize: '1.25rem' }}
              >
                {data.title.trim() || 'Untitled movie'}
              </Box>
              <Box component="span">{[data.director, data.year].filter(Boolean).join(', ')}</Box>
            </Stack>
            <Box component="dl">
              {data.writer ? <DetailItem title="Writer" value={data.writer} /> : undefined}
              {data.studio ? <DetailItem title="Studio" value={data.studio} /> : undefined}
              {data.duration ? <DetailItem title="Duration" value={duration} /> : undefined}
              {data.note ? <DetailItem multiline title="Note" value={data.note} /> : undefined}
            </Box>
          </>
        }
        actions={
          <>
            {!isCompleted ? (
              <Button
                variant="contained"
                color="success"
                onClick={() => toggleCompleteDialog()}
                startIcon={<DoneIcon />}
              >
                Complete
              </Button>
            ) : undefined}
            <Button
              variant="contained"
              color="primary"
              onClick={() => toggleEditDialog()}
              startIcon={<CreateIcon />}
            >
              Edit
            </Button>
            <DeleteButton
              loading={deleteMovie.isPending}
              variant="outlined"
              color="secondary"
              onClick={onDelete}
            />
          </>
        }
      >
        {editDialogOpen ? (
          <EditMovieDialog
            visible={editDialogOpen}
            closeDialog={toggleEditDialog}
            movieId={movieId}
          />
        ) : undefined}

        {completeDialogOpen ? (
          <CompleteDialog
            visible={completeDialogOpen}
            closeDialog={toggleCompleteDialog}
            onComplete={onComplete}
          />
        ) : undefined}
      </BaseDetailLayout>
    </>
  );
}
