import { Box, Container, Stack } from "@mui/material";
import { Grid } from "@mui/system";
import Head from "next/head";
import { CippImageCard } from "../components/CippCards/CippImageCard";
import { ApiGetCall } from "../api/ApiCall";
import { useMemo } from "react";

const BLOCKED_ROLES = ["anonymous", "authenticated"];

const Page = () => {
  const orgData = ApiGetCall({
    url: "/api/me",
    queryKey: "authmecipp",
  });

  const swaStatus = ApiGetCall({
    url: "/.auth/me",
    queryKey: "authmeswa",
    staleTime: 120000,
    refetchOnWindowFocus: true,
  });

  // Use useMemo to derive userRoles directly
  const userRoles = useMemo(() => {
    if (orgData.isSuccess && orgData.data?.clientPrincipal?.userRoles) {
      return orgData.data.clientPrincipal.userRoles.filter((role) => !BLOCKED_ROLES.includes(role));
    }
    return [];
  }, [orgData.isSuccess, orgData.data?.clientPrincipal?.userRoles]);

  const canReturnHome =
    swaStatus.isSuccess && !!swaStatus?.data?.clientPrincipal && userRoles.length > 0;
  const currentUrl = typeof window !== "undefined" ? window.location.href : "/";
  const message =
    orgData?.data?.message ||
    "You're not allowed to be here, or are logged in under the wrong account.";

  return (
    <>
      <Head>
        <title>401 - Access Denied</title>
      </Head>
      <Box
        sx={{
          flexGrow: 1,
          py: 4,
          height: "100vh", // Full height of the viewport
        }}
      >
        <Container maxWidth={false}>
          <Stack spacing={6} sx={{ height: "100%" }}>
            <Grid
              container
              spacing={3}
              justifyContent="center" // Center horizontally
              alignItems="center" // Center vertically
              sx={{ height: "100%" }} // Ensure the container takes full height
            >
              <Grid size={{ md: 6, xs: 12 }}>
                <CippImageCard
                  isFetching={false}
                  imageUrl="/assets/illustrations/undraw_online_test_re_kyfx.svg"
                  text={message}
                  title="Access Denied"
                  linkText={canReturnHome ? "Return to Home" : "Login"}
                  link={
                    canReturnHome
                      ? "/"
                      : `/.auth/login/aad?prompt=select_account&post_login_redirect_uri=${encodeURIComponent(
                          currentUrl
                        )}`
                  }
                />
              </Grid>
            </Grid>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

export default Page;
