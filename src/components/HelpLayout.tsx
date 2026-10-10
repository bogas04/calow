import NextLink from "next/link";
import type { ReactNode } from "react";
import { Box, Flex, Link, Text } from "./ui";

export default function HelpLayout({ children }: { children: ReactNode }) {
  return (
    <Flex minH="100vh" flexDir="column" backgroundColor="gray.50">
      <Box as="header" backgroundColor="white" borderBottom="1px solid" borderBottomColor="gray.200">
        <Flex maxW="72rem" w="full" mx="auto" px={[4, 6]} h="16" align="center" justify="space-between">
          <NextLink href="/help" passHref>
            <Link color="gray.800" fontWeight="bold" fontSize="lg" textDecoration="none">
              Calow{" "}
              <Text as="span" color="gray.500" fontWeight="normal" fontSize="sm">
                Help
              </Text>
            </Link>
          </NextLink>
          <NextLink href="/" passHref>
            <Link color="green.600" fontWeight="semibold">
              Back to Calow
            </Link>
          </NextLink>
        </Flex>
      </Box>

      <Box as="main" flex="1" w="full">
        {children}
      </Box>

      <Box as="footer" borderTop="1px solid" borderTopColor="gray.200" backgroundColor="white">
        <Flex maxW="72rem" w="full" mx="auto" px={[4, 6]} py={4} justify="space-between" align="center">
          <Text fontSize="sm" color="gray.500">
            Calow help
          </Text>
          <NextLink href="/" passHref>
            <Link fontSize="sm">Return to the app</Link>
          </NextLink>
        </Flex>
      </Box>
    </Flex>
  );
}
