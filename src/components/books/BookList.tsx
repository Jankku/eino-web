import { Box, Stack, ImageList, Typography } from '@mui/material';
import { useColumnCalculator } from '../../hooks/useColumnCalculator';
import ListItemImage from '../common/ListItemImage';
import { BookWithId } from '../../models/book';
import { useRestoreItemFocus } from '../../hooks/useRestoreItemFocus';

type BookListProps = {
  books: BookWithId[];
};

export default function BookList({ books }: BookListProps) {
  const columnCount = useColumnCalculator();
  const { getItemLinkState } = useRestoreItemFocus();

  if (books.length === 0) {
    return (
      <Stack sx={{ alignItems: 'center', pt: 3 }}>
        <Typography variant="h6">No books match these filters</Typography>
        <Typography sx={{ pt: 1 }}>Try changing the status or filters!</Typography>
      </Stack>
    );
  }

  return (
    <Box component="section">
      <ImageList cols={columnCount} gap={12}>
        {books.map((book) => (
          <ListItemImage
            key={book.book_id}
            title={book.title}
            detailText={book.author}
            status={book.status}
            score={book.score}
            itemId={book.book_id}
            imageUrl={book.image_url}
            navigationState={getItemLinkState(book.book_id)}
          />
        ))}
      </ImageList>
    </Box>
  );
}
