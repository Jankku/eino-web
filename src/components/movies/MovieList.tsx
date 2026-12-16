import { Box, Stack, ImageList, Typography } from '@mui/material';
import { useColumnCalculator } from '../../hooks/useColumnCalculator';
import ListItemImage from '../common/ListItemImage';
import { MovieWithId } from '../../models/movie';
import { useRestoreItemFocus } from '../../hooks/useRestoreItemFocus';

type MovieListProps = {
  movies: MovieWithId[];
};

export default function MovieList({ movies }: MovieListProps) {
  const columnCount = useColumnCalculator();
  const { getItemLinkState } = useRestoreItemFocus();

  if (movies.length === 0) {
    return (
      <Stack sx={{ alignItems: 'center', pt: 3 }}>
        <Typography variant="h6">No movies match these filters</Typography>
        <Typography sx={{ pt: 1 }}>Try changing the status or filters!</Typography>
      </Stack>
    );
  }

  return (
    <Box component="section">
      <ImageList cols={columnCount} gap={12}>
        {movies.map((movie) => (
          <ListItemImage
            key={movie.movie_id}
            title={movie.title}
            detailText={movie.director}
            status={movie.status}
            score={movie.score}
            itemId={movie.movie_id}
            imageUrl={movie.image_url}
            navigationState={getItemLinkState(movie.movie_id)}
          />
        ))}
      </ImageList>
    </Box>
  );
}
