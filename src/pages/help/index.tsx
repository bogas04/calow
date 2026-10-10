import NextLink from "next/link";
import { Box, Flex, Heading, Link, Text, UnorderedList, ListItem, VStack } from "../../components/ui";
import HelpLayout from "../../components/HelpLayout";
import EmptyArt from "../../svg/EmptyArt";

function HelpPage() {
  return (
    <HelpLayout>
      <Box w="full" maxW="64rem" mx="auto" px={[4, 6]} py={[6, 10]}>
        <VStack align="stretch" spacing={8}>
          <Flex flexDir={["column", "row"]} align="center" gap={8}>
            <Box flex="1">
              <Text color="green.600" fontSize="sm" fontWeight="semibold" textTransform="uppercase">
                A quick start
              </Text>
              <Heading as="h1" size="xl" mt={2}>
                Calow guide
              </Heading>
              <Text mt={3} color="gray.600" fontSize="lg">
                Calow is a simple food journal for tracking meals, nutrition, and daily progress. Your entries stay in
                this browser on this device.
              </Text>
            </Box>
            <Box flex="1" maxW="30rem">
              <EmptyArt
                role="img"
                aria-label="A person enjoying a meal at a table"
                style={{ width: "100%", height: "auto" }}
              />
            </Box>
          </Flex>

          <Box>
            <Heading as="h2" size="md" mb={2}>
              Add and review meals
            </Heading>
            <UnorderedList pl={5} className="list-disc space-y-2">
              <ListItem>Search the food list, enter the amount you ate, and add it to your day.</ListItem>
              <ListItem>
                For foods that are not listed, create a custom item with its nutrition values per 100 g. You can also
                use the optional Gemini helper to estimate a meal, then review the suggested items before adding them.
              </ListItem>
              <ListItem>
                Use the journal to review daily totals and previous meals. Bookmark meals you log often.
              </ListItem>
              <ListItem>Export a JSON backup from Settings to keep a copy of your data.</ListItem>
            </UnorderedList>
          </Box>

          <Box>
            <Heading as="h2" size="md" mb={2}>
              Sharing meals
            </Heading>
            <Text>
              Use Share on a meal to copy or send a link. Calow creates compact V3 links and can still read older shared
              links. For the payload grammar and field descriptions, see the{" "}
              <NextLink href="/help/encoded-url-format" passHref>
                <Link>encoded URL format reference</Link>
              </NextLink>
              .
            </Text>
          </Box>
        </VStack>
      </Box>
    </HelpLayout>
  );
}

HelpPage.pageTitle = "Help";
HelpPage.hideFooter = true;

export default HelpPage;
