import Head from '../../components/common/Head';
import { useEffect, useId, useRef, useState } from 'react';
import Quagga from '@ericblade/quagga2';
import { BarcodeScanner } from '../../components/common/BarcodeScanner';
import {
  Alert,
  AlertTitle,
  Box,
  Container,
  Fab,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import { useBookIsbnSearch } from '../../data/books/useBookIsbnSearch';
import { Book } from '../../models/book';
import { useNavigate } from 'react-router';
import { useCustomSnackbar } from '../../hooks/useCustomSnackbar';
import ScanBookAddDialog from '../../components/books/ScanBookAddDialog';
import { getActiveCameraTrack, stopScannerCamera } from '../../utils/scannerCameraUtil';

const backCameraLabelPattern = /back|rear|environment|facing back/i;

const findBackCamera = (cameras: MediaDeviceInfo[]) => {
  const backCameras = cameras
    .filter((camera) => backCameraLabelPattern.test(camera.label))
    .toSorted((a, b) => a.label.localeCompare(b.label));
  return backCameras.length > 0 ? backCameras[0] : undefined;
};

// Before camera permission is granted, browsers return devices without ids or labels.
const getSelectableCameras = (cameras: MediaDeviceInfo[]) =>
  cameras.filter((camera) => camera.deviceId);

type TorchMediaTrackConstraintSet = MediaTrackConstraintSet & {
  torch?: boolean;
};

export default function BookScanner() {
  const cameraSelectId = useId();
  const navigate = useNavigate();
  const { showErrorSnackbar } = useCustomSnackbar();
  const isbnSearchMutation = useBookIsbnSearch();
  const scannerRef = useRef<HTMLDivElement>(null);
  const isScanLockedRef = useRef(false);
  const isRedirectingRef = useRef(false);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [cameraId, setCameraId] = useState<string>();
  const [activeCameraId, setActiveCameraId] = useState<string>();
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string>();
  const [initialValues, setInitialValues] = useState<Partial<Book>>();
  const torchOnRef = useRef(false);
  const [scannerKey, setScannerKey] = useState(0);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const enumerateCameras = async () => {
      const cameras = await Quagga.CameraAccess.enumerateVideoDevices();
      return cameras;
    };

    const initCamera = async () => {
      const cameras = await enumerateCameras().catch(() => null);
      if (cancelled) {
        return;
      }

      if (!cameras) {
        setCameraError('Unable to load camera devices. Check your browser camera permissions.');
      } else if (cameras.length === 0) {
        setCameraError(
          'No cameras found. Connect a camera and allow camera access in your browser.',
        );
      } else {
        const selectableCameras = getSelectableCameras(cameras);
        setCameras(selectableCameras);
        setCameraId(findBackCamera(selectableCameras)?.deviceId);
      }
      setCameraReady(true);
    };

    initCamera();

    return () => {
      cancelled = true;
      stopScannerCamera();
    };
  }, []);

  const onCameraError = () => {
    setCameraError(
      'Unable to start the camera. Allow camera access in your browser and make sure the camera is not in use by another app.',
    );
  };

  const onCameraStarted = async () => {
    setActiveCameraId(getActiveCameraTrack()?.getSettings().deviceId);
    // Permission is granted now, so device ids and labels are available
    const cameras = await Quagga.CameraAccess.enumerateVideoDevices().catch(() => null);
    if (cameras) {
      setCameras(getSelectableCameras(cameras));
    }
  };

  const restartScanner = () => {
    stopScannerCamera();
    setInitialValues(undefined);
    setCreateDialogOpen(false);
    isbnSearchMutation.reset();
    isScanLockedRef.current = false;
    setScannerKey((prev) => prev + 1);
  };

  const onTorchClick = async () => {
    const newTorch = !torchOnRef.current;

    const track = getActiveCameraTrack();
    const supportsTorch = track?.getCapabilities && 'torch' in track.getCapabilities();

    if (track && supportsTorch) {
      const torchConstraint: TorchMediaTrackConstraintSet = { torch: newTorch };
      await track.applyConstraints({ advanced: [torchConstraint] });
      torchOnRef.current = newTorch;
    }
  };

  const onDetected = (isbn: string) => {
    if (isScanLockedRef.current) {
      return;
    }

    isScanLockedRef.current = true;
    setInitialValues({ isbn });
    setCreateDialogOpen(true);
    stopScannerCamera();

    isbnSearchMutation.mutate(isbn, {
      onSuccess: (book) => {
        if (!book) {
          return;
        }
        setInitialValues((prev) => ({
          ...prev,
          ...book,
          isbn: prev?.isbn ?? book.isbn,
        }));
      },
      onError: () => {
        showErrorSnackbar('Failed to fetch book details for scanned ISBN');
      },
    });
  };

  const onCreateSuccess = () => {
    isRedirectingRef.current = true;
    navigate('/books');
  };

  const onCloseDialog = () => {
    if (isRedirectingRef.current) {
      isScanLockedRef.current = false;
      setCreateDialogOpen(false);
      return;
    }
    restartScanner();
  };

  if (cameraError) {
    return (
      <Container sx={{ py: 2 }}>
        <Head pageTitle="Scan books" />
        <Alert severity="error">
          <AlertTitle>Camera unavailable</AlertTitle>
          {cameraError} Reload this page to try again.
        </Alert>
      </Container>
    );
  }

  return (
    <Container disableGutters maxWidth={false} sx={{ position: 'relative' }}>
      <Head pageTitle="Scan books" />
      <style>
        {`#scanner-container video {
            position: absolute;
            inset: 0;
            width: 100% !important;
            height: 100% !important;
            object-fit: cover;
          }`}
      </style>
      <Box
        id="scanner-container"
        ref={scannerRef}
        sx={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}
      >
        {cameraReady && !createDialogOpen ? (
          <BarcodeScanner
            key={scannerKey}
            scannerRef={scannerRef}
            cameraId={cameraId}
            onDetected={onDetected}
            onError={onCameraError}
            onStarted={onCameraStarted}
          />
        ) : null}
      </Box>
      <Box sx={{ position: 'fixed', bottom: 16, left: 16, zIndex: 2 }}>
        <FormControl fullWidth>
          <InputLabel htmlFor={cameraSelectId}>Camera</InputLabel>
          <Select
            native
            label="Camera"
            inputProps={{ id: cameraSelectId }}
            value={cameraId ?? activeCameraId ?? ''}
            disabled={cameras.length === 0}
            onChange={(event) => setCameraId(event.target.value)}
          >
            {cameras.map((camera) => (
              <option key={camera.deviceId} value={camera.deviceId}>
                {camera.label || camera.deviceId}
              </option>
            ))}
          </Select>
        </FormControl>
      </Box>
      <Fab
        color="primary"
        aria-label={'Enable/disable Torch'}
        onClick={onTorchClick}
        sx={{ position: 'fixed', right: 16, bottom: 16, zIndex: 2 }}
      >
        <FlashOnIcon />
      </Fab>
      {createDialogOpen ? (
        <ScanBookAddDialog
          visible={createDialogOpen}
          closeDialog={onCloseDialog}
          initialValues={initialValues}
          onSuccess={onCreateSuccess}
          prefillLoading={isbnSearchMutation.isPending}
        />
      ) : undefined}
    </Container>
  );
}
