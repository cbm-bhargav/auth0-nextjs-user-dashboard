import { prisma } from '@/lib/prisma';
import { getSession } from '@auth0/nextjs-auth0';
import { NextResponse } from 'next/server';

// POST - Create or update user
export async function POST(request) {
  console.log('[User API] POST called at', new Date().toISOString());
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { user } = session;
    
    try {
      // Try to find existing user first
      let dbUser = await prisma.user.findUnique({
        where: { auth0Id: user.sub }
      });

      if (dbUser) {
        // Update existing user
        dbUser = await prisma.user.update({
          where: { auth0Id: user.sub },
          data: {
            lastLogin: new Date(),
            loginCount: { increment: 1 },
            name: user.name,
            picture: user.picture,
          }
        });
      } else {
        // Create new user
        dbUser = await prisma.user.create({
          data: {
            auth0Id: user.sub,
            email: user.email,
            name: user.name,
            picture: user.picture,
            loginCount: 1,
            lastLogin: new Date(),
          }
        });
      }

      return NextResponse.json({
        success: true,
        user: dbUser
      });

    } catch (prismaError) {
      // Handle the unique constraint error specifically
      if (prismaError.code === 'P2002') {
        console.log('User already exists, fetching existing user...');
        
        // If user was created between our check and create, just fetch it
        const existingUser = await prisma.user.findUnique({
          where: { auth0Id: user.sub }
        });

        if (existingUser) {
          // Update the existing user
          const updatedUser = await prisma.user.update({
            where: { auth0Id: user.sub },
            data: {
              lastLogin: new Date(),
              loginCount: user.loginCount,
              name: user.name,
              picture: user.picture,
            }
          });

          return NextResponse.json({
            success: true,
            user: updatedUser
          });
        }
      }
      
      // Re-throw if it's not a unique constraint error
      throw prismaError;
    }

  } catch (error) {
    console.error('Error managing user:', error);
    return NextResponse.json(
      { error: 'Failed to manage user data' },
      { status: 500 }
    );
  }
}

// GET - Fetch current user
export async function GET() {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { auth0Id: session.user.sub }
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: dbUser
    });

  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user data' },
      { status: 500 }
    );
  }
}