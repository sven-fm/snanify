// The shared river code passes Next's cache hint to fetch. The app never calls that path,
// but it typechecks the file, so the option is declared here as Next declares it.
interface RequestInit {
  next?: { revalidate?: number | false; tags?: string[] };
}
