-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Screening" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "movieId" INTEGER NOT NULL,
    "date" DATETIME NOT NULL,
    "hall" TEXT NOT NULL DEFAULT 'Main Hall',
    "price" REAL NOT NULL DEFAULT 0.0,
    CONSTRAINT "Screening_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Screening" ("date", "id", "movieId") SELECT "date", "id", "movieId" FROM "Screening";
DROP TABLE "Screening";
ALTER TABLE "new_Screening" RENAME TO "Screening";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
