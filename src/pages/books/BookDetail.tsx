import Head from '../../components/common/Head';
import { useIsMobile } from '../../hooks/useIsMobile';
import { Box, Button, capitalize, Stack } from '@mui/material';
import CreateIcon from '@mui/icons-material/Create';
import BookIcon from '@mui/icons-material/Book';
import { DateTime } from 'luxon';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import EditBookDialog from '../../components/books/EditBookDialog';
import DetailItem from '../../components/common/DetailItem';
import { useCustomSnackbar } from '../../hooks/useCustomSnackbar';
import { useBookDetail } from '../../data/books/useBookDetail';
import { useDeleteBook } from '../../data/books/useDeleteBook';
import DeleteButton from '../../components/common/DeleteButton';
import BaseDetailLayout from '../../components/layout/BaseDetailLayout';
import { useToggle } from '@uidotdev/usehooks';
import DoneIcon from '@mui/icons-material/Done';
import CompleteDialog from '../../components/common/CompleteDialog';
import { useUpdateBook } from '../../data/books/useUpdateBook';
import { bookSchema, toBookFormValues } from '../../models/book';
import { getReadingText } from '../../utils/statusUtil';
import { languageCodeToName } from '../../utils/languages';
import ScoreChip from '../../components/common/ScoreChip';
import StatusChip from '../../components/common/StatusChip';

const numberFormatter = new Intl.NumberFormat();

export default function BookDetail() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookId = useParams().bookId!;
  const { showSuccessSnackbar, showErrorSnackbar } = useCustomSnackbar();
  const [editDialogOpen, toggleEditDialog] = useToggle(false);
  const [completeDialogOpen, toggleCompleteDialog] = useToggle(false);
  const { data } = useBookDetail(bookId);
  const updateBook = useUpdateBook(bookId);
  const deleteBook = useDeleteBook();

  const isReading = data.status === 'reading';
  const isPlanned = data.status === 'planned';
  const isCompleted = data.status === 'completed';

  const start = data.start_date ? DateTime.fromISO(data.start_date) : null;
  const end = data.end_date ? DateTime.fromISO(data.end_date) : null;

  const diffLongerThanYear = start && end ? end.diff(start, 'days').days >= 365 : false;

  const readingTimeRelative =
    start && end
      ? end.diff(start, diffLongerThanYear ? 'years' : 'days').toHuman({ maximumFractionDigits: 0 })
      : null;

  const endDateRelativeToNow = end?.toRelative();

  const formattedStatus = capitalize(data.status);

  const statusChipText =
    isCompleted && end
      ? `${formattedStatus} ${endDateRelativeToNow}${readingTimeRelative ? ` in ${readingTimeRelative}` : ''}`
      : data.status === 'dropped' && end
        ? `${formattedStatus} ${endDateRelativeToNow}`
        : isReading
          ? getReadingText(start)
          : data.status === 'on-hold' && end
            ? `${formattedStatus} for ${endDateRelativeToNow?.replace('ago', '')}`
            : formattedStatus;

  const copyToClipboard = async () => {
    const contents = data.author ? `${data.author} - ${data.title}` : data.title;
    try {
      await navigator.clipboard.writeText(contents);
      showSuccessSnackbar('Title and author copied to clipboard');
    } catch {
      showErrorSnackbar('Failed to copy');
    }
  };

  const onReading = () => {
    const isoDatetime = DateTime.now().toISO();
    updateBook.mutate(
      bookSchema.parse({
        ...data,
        status: 'reading',
        start_date: isoDatetime,
        end_date: isoDatetime,
      }),
      {
        onSuccess: () => {
          showSuccessSnackbar('Book marked as reading');
        },
        onError: () => {
          showErrorSnackbar('Failed to mark book as reading');
        },
      },
    );
  };

  const onComplete = (score: number) => {
    updateBook.mutate(
      toBookFormValues({ ...data, score, status: 'completed', end_date: DateTime.now().toISO() }),
      {
        onSuccess: () => {
          showSuccessSnackbar('Book marked as completed');
        },
        onError: () => {
          showErrorSnackbar('Failed to mark book as completed');
        },
      },
    );
  };

  const onDelete = () => {
    deleteBook.mutate(bookId, {
      onSuccess: () => {
        showSuccessSnackbar('Book deleted');
        navigate({ pathname: '/books', search: searchParams.toString() });
      },
      onError: () => {
        showErrorSnackbar('Failed to delete book');
      },
    });
  };

  return (
    <>
      <Head pageTitle={`${data.title.trim() || 'Untitled book'} | Books`} />
      <BaseDetailLayout
        imageUrl={data.image_url}
        copyText="Copy title and author"
        onCopy={copyToClipboard}
        details={
          <>
            <Stack direction="row" sx={{ mb: 0.5 }}>
              <ScoreChip score={data.score} />
              <StatusChip
                status={data.status}
                chipText={statusChipText}
                tooltipText={
                  isReading && start
                    ? `Started ${start.toLocaleString()}`
                    : !isPlanned && start && end
                      ? `Reading time: ${readingTimeRelative} (${start.toLocaleString()}–${end.toLocaleString()})`
                      : ''
                }
              />
            </Stack>
            <Stack sx={{ mb: 2 }}>
              <Box
                component={isMobile ? 'h1' : 'h2'}
                data-detail-heading
                tabIndex={-1}
                sx={{ m: 0, fontWeight: 600, fontSize: '1.25rem' }}
              >
                {data.title.trim() || 'Untitled book'}
              </Box>
              <Box component="span">{[data.author, data.year].filter(Boolean).join(', ')}</Box>
            </Stack>
            <Box component="dl">
              {data.publisher ? <DetailItem title="Publisher" value={data.publisher} /> : undefined}
              {data.pages ? (
                <DetailItem title="Pages" value={numberFormatter.format(data.pages)} />
              ) : undefined}
              {data.language_code ? (
                <DetailItem title="Language" value={languageCodeToName(data.language_code)} />
              ) : undefined}
              {data.isbn ? <DetailItem title="ISBN" value={data.isbn} /> : undefined}
              {data.note ? <DetailItem multiline title="Note" value={data.note} /> : undefined}
            </Box>
          </>
        }
        actions={
          <>
            {isReading ? (
              <Button
                variant="contained"
                color="success"
                onClick={() => toggleCompleteDialog()}
                startIcon={<DoneIcon />}
              >
                Complete
              </Button>
            ) : undefined}
            {isPlanned ? (
              <Button
                variant="contained"
                color="primary"
                onClick={onReading}
                startIcon={<BookIcon />}
              >
                Start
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
              loading={deleteBook.isPending}
              variant="outlined"
              color="secondary"
              onClick={onDelete}
            />
          </>
        }
      >
        {editDialogOpen ? (
          <EditBookDialog visible={editDialogOpen} closeDialog={toggleEditDialog} bookId={bookId} />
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
