// app/api/uploadthing/core.ts
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

const f = createUploadthing();

const auth = (req: Request) => { 
  console.log("Auth request from:", req.headers.get("origin"));
  return { id: "fakeId" }; 
};

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
  imageUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })

    .middleware(async ({ req }) => {
 
      const user = await auth(req);

      if (!user) throw new UploadThingError("Unauthorized");

      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Image uploaded:", file.name, "size:", file.size);
      return { uploadedBy: metadata.userId };
    }),

    pdfUploader: f({ 
      pdf: { 
        maxFileSize: "8MB", 
        maxFileCount: 1 
      } 
    })
      .middleware(async ({ req }) => {
        const user = await auth(req);
        if (!user) throw new UploadThingError("Unauthorized");
        return { userId: user.id };
      })
      .onUploadComplete(async ({ metadata, file }) => {
        console.log("PDF upload success:", file.ufsUrl);
        return { uploadedBy: metadata.userId };
      }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
