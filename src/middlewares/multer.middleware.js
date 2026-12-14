import multer from "multer"
import { tmpdir } from "node:os"

export const upload = multer({ dest: tmpdir() })
